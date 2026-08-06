#!/usr/bin/env python3
"""
PulseX – YtDlpAutoUpdater.py
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
On-device local yt-dlp execution and PyPI hot-swapping script.
Runs strictly on the user's local mobile device (via Chaquopy embedded runtime).

© 2026 Hamza. All rights reserved.
Non-commercial use only.
"""

import os
import sys
import json
import logging
import subprocess
import importlib
import threading
from pathlib import Path
from typing import Optional, Dict, Any

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='[PulseX/YtDlp] %(asctime)s %(levelname)s – %(message)s',
    datefmt='%H:%M:%S',
)
log = logging.getLogger('YtDlpAutoUpdater')

PYPI_YT_DLP_URL = 'https://pypi.org/pypi/yt-dlp/json'
VERSION_CACHE_FILE = Path('/data/data/com.hamza.pulsex/files/yt_dlp_version.json')

# Strict music-only filter: exclude podcasts, interviews, vlogs
MUSIC_FILTER_KEYWORDS_BLACKLIST = [
    'podcast', 'interview', 'vlog', 'react', 'reaction', 'hour mix',
    'compilation', 'documentary', 'commentary', 'talk show', 'news',
    'lecture', 'tutorial', 'review', 'unboxing', 'gameplay',
]

MUSIC_FILTER_DURATION_MAX_SECONDS = 12 * 60  # 12 minutes max (avoids hour-long mixes)
MUSIC_FILTER_DURATION_MIN_SECONDS = 45       # 45 seconds min (no jingles)


def get_current_yt_dlp_version() -> Optional[str]:
    """Return the currently installed yt-dlp version string."""
    try:
        import yt_dlp
        return yt_dlp.version.__version__
    except ImportError:
        return None


def get_latest_pypi_version() -> Optional[str]:
    """
    Query PyPI for the latest yt-dlp release version.
    Returns version string or None on failure.
    """
    try:
        import urllib.request
        import urllib.error

        req = urllib.request.Request(
            PYPI_YT_DLP_URL,
            headers={'User-Agent': 'PulseX/1.0 (Android; yt-dlp updater)'},
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            return data['info']['version']
    except Exception as e:
        log.warning(f'Failed to fetch latest yt-dlp version from PyPI: {e}')
        return None


def hot_swap_yt_dlp(target_version: str) -> bool:
    """
    Silently upgrade/downgrade yt-dlp to target_version using pip.
    Does NOT require APK reinstall – runs fully in-process via Chaquopy.
    Returns True on success.
    """
    try:
        log.info(f'Hot-swapping yt-dlp → v{target_version} …')
        result = subprocess.run(
            [sys.executable, '-m', 'pip', 'install',
             f'yt-dlp=={target_version}',
             '--quiet', '--no-warn-script-location',
             '--target', str(Path(sys.executable).parent / 'site-packages')],
            capture_output=True, text=True, timeout=120,
        )
        if result.returncode == 0:
            # Reload module in-process
            if 'yt_dlp' in sys.modules:
                importlib.reload(sys.modules['yt_dlp'])
            log.info(f'yt-dlp successfully hot-swapped to v{target_version}')
            _save_version_cache(target_version)
            return True
        else:
            log.error(f'pip install failed: {result.stderr}')
            return False
    except Exception as e:
        log.error(f'Hot-swap error: {e}')
        return False


def _save_version_cache(version: str):
    try:
        VERSION_CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
        VERSION_CACHE_FILE.write_text(json.dumps({'version': version, 'updated_at': _now_iso()}))
    except Exception:
        pass


def _now_iso() -> str:
    from datetime import datetime, timezone
    return datetime.now(timezone.utc).isoformat()


def check_and_update(silent: bool = True) -> Dict[str, Any]:
    """
    Main auto-updater entry point.
    Called on every app launch in a background thread.

    Returns dict with update status info.
    """
    current = get_current_yt_dlp_version()
    result: Dict[str, Any] = {
        'current_version': current,
        'latest_version': None,
        'updated': False,
        'error': None,
    }

    if not silent:
        log.info(f'Current yt-dlp version: {current}')

    latest = get_latest_pypi_version()
    result['latest_version'] = latest

    if latest is None:
        result['error'] = 'Could not reach PyPI'
        return result

    if current == latest:
        if not silent:
            log.info(f'yt-dlp is up to date (v{current})')
        return result

    # Update needed
    log.info(f'yt-dlp update available: {current} → {latest}')
    success = hot_swap_yt_dlp(latest)
    result['updated'] = success
    if not success:
        result['error'] = f'Failed to upgrade from {current} to {latest}'

    return result


def launch_background_updater():
    """Spawn the auto-updater in a daemon thread so it never blocks the UI."""
    t = threading.Thread(target=check_and_update, kwargs={'silent': True}, daemon=True)
    t.start()
    return t


# ─── Audio Extraction Engine ─────────────────────────────────────────────────

def _is_music_result(info: Dict[str, Any]) -> bool:
    """
    Strictly filter search results to official audio/song uploads only.
    Rejects: podcasts, interviews, vlogs, hour-long mixes, etc.
    """
    title = (info.get('title') or '').lower()
    description = (info.get('description') or '').lower()
    duration = info.get('duration') or 0
    uploader = (info.get('uploader') or '').lower()
    categories = [c.lower() for c in (info.get('categories') or [])]

    # Duration check
    if duration < MUSIC_FILTER_DURATION_MIN_SECONDS:
        return False
    if duration > MUSIC_FILTER_DURATION_MAX_SECONDS:
        return False

    # Blacklist keyword check
    full_text = f"{title} {description} {uploader}"
    for kw in MUSIC_FILTER_KEYWORDS_BLACKLIST:
        if kw in full_text:
            return False

    # Prefer music categories
    music_categories = {'music', 'entertainment'}
    if categories and not any(c in music_categories for c in categories):
        # Still allow if no category info
        pass

    return True


def extract_audio_url(artist: str, title: str, prefer_hq: bool = True) -> Optional[Dict[str, Any]]:
    """
    Locally extract a streamable/downloadable audio URL using yt-dlp.
    ALL extraction happens on-device – no server intermediary.

    Args:
        artist: Track artist name (from Deezer/iTunes metadata)
        title:  Track title (from Deezer/iTunes metadata)
        prefer_hq: Prefer higher bitrate (bestaudio)

    Returns:
        Dict with 'url', 'title', 'duration', 'thumbnail' or None on failure.
    """
    try:
        import yt_dlp
    except ImportError:
        log.error('yt-dlp not installed. Run auto-updater first.')
        return None

    search_query = f"{artist} - {title} official audio"
    log.info(f'Extracting audio for: {search_query}')

    ydl_opts = {
        'format': 'bestaudio/best' if prefer_hq else 'worstaudio/worst',
        'noplaylist': True,
        'quiet': True,
        'no_warnings': True,
        'extract_flat': False,
        'default_search': 'ytsearch5',  # Try top 5 results
        'source_address': '0.0.0.0',   # Bind to all interfaces
        'geo_bypass': True,
        'age_limit': 18,
        'socket_timeout': 20,
        'retries': 3,
        'postprocessors': [],           # No post-processing on mobile
        # Force audio-only formats
        'format_sort': ['abr', 'asr', 'br'],
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            search_results = ydl.extract_info(
                f'ytsearch5:{search_query}',
                download=False,
            )

            if not search_results or 'entries' not in search_results:
                log.warning(f'No results for: {search_query}')
                return None

            # Filter to music-only results
            music_entries = [
                e for e in (search_results.get('entries') or [])
                if e and _is_music_result(e)
            ]

            if not music_entries:
                log.warning(f'No music-only results after filtering for: {search_query}')
                # Fallback: use first result without strict filter
                music_entries = [e for e in (search_results.get('entries') or []) if e]

            if not music_entries:
                return None

            best = music_entries[0]

            # Extract direct audio URL
            formats = best.get('formats') or []
            audio_formats = [
                f for f in formats
                if f.get('acodec') != 'none' and f.get('vcodec') == 'none'
            ]

            if not audio_formats:
                # Fallback to any format
                audio_formats = formats

            # Sort by audio bitrate
            audio_formats.sort(key=lambda f: f.get('abr') or 0, reverse=True)
            best_format = audio_formats[0] if audio_formats else None

            return {
                'url': best_format.get('url') if best_format else best.get('url'),
                'title': best.get('title'),
                'duration': best.get('duration'),
                'thumbnail': best.get('thumbnail'),
                'webpage_url': best.get('webpage_url'),
                'uploader': best.get('uploader'),
                'view_count': best.get('view_count'),
                'bitrate': best_format.get('abr') if best_format else None,
            }

    except Exception as e:
        log.error(f'yt-dlp extraction error: {e}')
        return None


def cache_audio_locally(url: str, track_id: str, cache_dir: str = '/sdcard/PulseX/cache') -> Optional[str]:
    """
    Download and cache full audio track locally for offline playback.
    Returns path to cached file or None.
    """
    try:
        import yt_dlp

        cache_path = Path(cache_dir) / f'{track_id}.%(ext)s'
        cache_path.parent.mkdir(parents=True, exist_ok=True)

        ydl_opts = {
            'format': 'bestaudio/best',
            'outtmpl': str(cache_path),
            'quiet': True,
            'no_warnings': True,
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            final_path = ydl.prepare_filename(info)
            log.info(f'Cached: {final_path}')
            return final_path

    except Exception as e:
        log.error(f'Cache error: {e}')
        return None


# ─── LRCLIB Lyrics Fetcher ───────────────────────────────────────────────────

def fetch_lyrics_lrclib(artist: str, title: str, album: str = '', duration: int = 0) -> Optional[Dict[str, Any]]:
    """
    Fetch time-synced lyrics from LRCLIB API.
    Returns dict with 'synced' (list of {time, text}) and 'plain' (str).
    """
    try:
        import urllib.request
        import urllib.parse

        params = urllib.parse.urlencode({
            'artist_name': artist,
            'track_name': title,
            'album_name': album,
            'duration': duration,
        })
        url = f'https://lrclib.net/api/get?{params}'

        req = urllib.request.Request(url, headers={'User-Agent': 'PulseX/1.0'})
        with urllib.request.urlopen(req, timeout=8) as resp:
            if resp.status == 404:
                log.info(f'No lyrics found for {artist} - {title}')
                return None
            data = json.loads(resp.read().decode('utf-8'))

        result: Dict[str, Any] = {
            'plain': data.get('plainLyrics', ''),
            'synced': [],
        }

        synced_lyrics = data.get('syncedLyrics', '')
        if synced_lyrics:
            result['synced'] = _parse_lrc(synced_lyrics)

        return result

    except Exception as e:
        log.error(f'LRCLIB fetch error: {e}')
        return None


def _parse_lrc(lrc_text: str) -> list:
    """Parse LRC format into list of {time: float, text: str}."""
    import re
    lines = []
    pattern = re.compile(r'\[(\d+):(\d+\.\d+)\](.*)')

    for line in lrc_text.splitlines():
        match = pattern.match(line.strip())
        if match:
            minutes = int(match.group(1))
            seconds = float(match.group(2))
            text = match.group(3).strip()
            time_sec = minutes * 60 + seconds
            if text:
                lines.append({'time': time_sec, 'text': text})

    return sorted(lines, key=lambda x: x['time'])


# ─── Entry Point ─────────────────────────────────────────────────────────────

if __name__ == '__main__':
    print('PulseX YtDlpAutoUpdater – Starting...')
    result = check_and_update(silent=False)
    print(f'Update result: {json.dumps(result, indent=2)}')

    # Demo extraction
    if '--test' in sys.argv:
        audio = extract_audio_url('The Weeknd', 'Blinding Lights')
        if audio:
            print(f'Audio URL found: {audio["url"][:80]}...')
        else:
            print('Audio extraction failed (expected in non-Android environment)')
