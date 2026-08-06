#!/usr/bin/env python3
"""
PulseX – app.py (Fixed Edition)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Local backend engine for PulseX.
Handles: local search caching, lyrics parsing via LRCLIB,
         local yt-dlp execution, Deezer/iTunes metadata fetching.
"""

import os
import sys
import json
import time
import hashlib
import logging
import threading
import subprocess
import urllib.request
import urllib.parse
from pathlib import Path
from typing import Optional, Dict, Any, List

# ── Dynamic Package Installer ────────────────────────────────────────────────
def ensure_dependencies():
    required = ['flask', 'flask-cors', 'requests', 'yt-dlp']
    for pkg in required:
        try:
            __import__(pkg.replace('-', '_'))
        except ImportError:
            print(f'[PulseX] Installing {pkg}...')
            subprocess.check_call([sys.executable, '-m', 'pip', 'install', pkg, '-q'])

ensure_dependencies()

from flask import Flask, jsonify, request
from flask_cors import CORS
import yt_dlp

# ── Config ────────────────────────────────────────────────────────────────────
HOST = '127.0.0.1'
PORT = 5000
DEBUG = os.getenv('PULSEX_DEBUG', '0') == '1'
CACHE_DIR = Path(os.getenv('PULSEX_CACHE_DIR', '/tmp/pulsex_cache'))
CACHE_TTL_SECONDS = 3600 * 6  # 6 Hours

logging.basicConfig(
    level=logging.DEBUG if DEBUG else logging.INFO,
    format='[PulseX/Backend] %(asctime)s %(levelname)s – %(message)s',
)
log = logging.getLogger('pulsex')

app = Flask(__name__)
CORS(app, origins='*')
CACHE_DIR.mkdir(parents=True, exist_ok=True)

# ── Simple Disk Cache ────────────────────────────────────────────────────────
def _cache_key(prefix: str, *args) -> str:
    raw = f"{prefix}:{'|'.join(str(a) for a in args)}"
    return hashlib.sha256(raw.encode()).hexdigest()

def _cache_get(key: str) -> Optional[Any]:
    path = CACHE_DIR / f'{key}.json'
    if not path.exists():
        return None
    try:
        data = json.loads(path.read_text())
        if time.time() - data.get('_ts', 0) > CACHE_TTL_SECONDS:
            path.unlink(missing_ok=True)
            return None
        return data.get('_data')
    except Exception:
        return None

def _cache_set(key: str, data: Any):
    path = CACHE_DIR / f'{key}.json'
    try:
        path.write_text(json.dumps({'_ts': time.time(), '_data': data}))
    except Exception:
        pass

# ── Core yt-dlp Audio Extraction Engine ───────────────────────────────────────
def direct_extract_audio(artist: str, title: str) -> Optional[Dict[str, Any]]:
    """Extract direct raw audio URL locally using embedded yt-dlp."""
    query = f"ytsearch1:{artist} - {title} official audio"
    ydl_opts = {
        'format': 'bestaudio/best',
        'noplaylist': True,
        'quiet': True,
        'no_warnings': True,
        'default_search': 'ytsearch',
        'user_agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(query, download=False)
            if 'entries' in info and len(info['entries']) > 0:
                entry = info['entries'][0]
                return {
                    'url': entry.get('url'),
                    'title': entry.get('title'),
                    'duration': entry.get('duration'),
                    'id': entry.get('id')
                }
    except Exception as e:
        log.error(f"yt-dlp native extraction error: {e}")
    return None

# ── Metadata Providers (Deezer & iTunes) ──────────────────────────────────────
def search_deezer(query: str, limit: int = 15) -> List[Dict[str, Any]]:
    cache_key = _cache_key('deezer', query, limit)
    cached = _cache_get(cache_key)
    if cached: return cached

    try:
        params = urllib.parse.urlencode({'q': query, 'limit': limit})
        url = f'https://api.deezer.com/search?{params}'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))

        results = []
        for track in data.get('data', []):
            results.append({
                'id': str(track.get('id', '')),
                'title': track.get('title', ''),
                'artist': track.get('artist', {}).get('name', ''),
                'album': track.get('album', {}).get('title', ''),
                'albumArt': track.get('album', {}).get('cover_xl', '') or track.get('album', {}).get('cover_big', ''),
                'duration': track.get('duration', 0),
            })
        _cache_set(cache_key, results)
        return results
    except Exception as e:
        log.error(f'Deezer search error: {e}')
        return []

def search_itunes(query: str, limit: int = 15) -> List[Dict[str, Any]]:
    cache_key = _cache_key('itunes', query, limit)
    cached = _cache_get(cache_key)
    if cached: return cached

    try:
        params = urllib.parse.urlencode({'term': query, 'media': 'music', 'entity': 'song', 'limit': limit})
        url = f'https://itunes.apple.com/search?{params}'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))

        results = []
        for track in data.get('results', []):
            results.append({
                'id': str(track.get('trackId', '')),
                'title': track.get('trackName', ''),
                'artist': track.get('artistName', ''),
                'album': track.get('collectionName', ''),
                'albumArt': (track.get('artworkUrl100', '') or '').replace('100x100', '600x600'),
                'duration': int(track.get('trackTimeMillis', 0) / 1000),
            })
        _cache_set(cache_key, results)
        return results
    except Exception as e:
        log.error(f'iTunes search error: {e}')
        return []

# ── Endpoints ────────────────────────────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'engine': 'PulseX Local Engine'})

@app.route('/api/search', methods=['GET'])
def search():
    query = request.args.get('q', '').strip()
    limit = min(int(request.args.get('limit', 15)), 50)
    if not query:
        return jsonify({'error': 'Query required', 'results': []}), 400

    results = search_deezer(query, limit)
    if not results:
        results = search_itunes(query, limit)

    return jsonify({'results': results})

@app.route('/api/audio', methods=['GET'])
def get_audio():
    artist = request.args.get('artist', '').strip()
    title = request.args.get('title', '').strip()
    if not artist or not title:
        return jsonify({'error': 'artist and title are required'}), 400

    cache_key = _cache_key('audio', artist, title)
    cached = _cache_get(cache_key)
    if cached:
        return jsonify({'audio': cached, 'cached': True})

    log.info(f'Extracting audio: {artist} - {title}')
    audio_info = direct_extract_audio(artist, title)

    if not audio_info:
        return jsonify({'error': 'Could not extract audio stream'}), 404

    _cache_set(cache_key, audio_info)
    return jsonify({'audio': audio_info, 'cached': False})

if __name__ == '__main__':
    log.info(f'Serving PulseX Engine on http://{HOST}:{PORT}')
    app.run(host=HOST, port=PORT, debug=DEBUG, threaded=True, use_reloader=False)
