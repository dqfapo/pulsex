import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { t } from '../utils/i18n';
import {
  ChevronDown, Share2, Heart, Shuffle, SkipBack, Play, Pause,
  SkipForward, Repeat, Repeat1, Volume2, VolumeX, ListMusic,
  Clock, Plus, MoreHorizontal, Download, CheckCircle,
} from 'lucide-react';
import { MOCK_TRACKS_EXPORT } from '../store/useStore';

type DrawerTab = 'lyrics' | 'queue' | 'more';

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

export const SpotifyPlayerUI: React.FC = () => {
  const {
    currentTrack, isPlaying, togglePlay, nextTrack, prevTrack,
    progress, setProgress, duration, setDuration, volume, setVolume,
    isShuffle, toggleShuffle, repeatMode, cycleRepeat,
    showPlayerFull, setShowPlayerFull, playerDrawerTab, setPlayerDrawerTab,
    lyrics, currentLyricIndex, setCurrentLyricIndex, lyricsLoading,
    toggleLike, isLiked, addToQueue, queue,
    language, showToast,
    user, setShowAuthModal,
  } = useStore();

  const [heartAnimating, setHeartAnimating] = useState(false);
  const [sleepModalOpen, setSleepModalOpen] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState(30);
  const [sleepActive, setSleepActive] = useState(false);
  const [sleepEnd, setSleepEnd] = useState<number | null>(null);
  const [addListModalOpen, setAddListModalOpen] = useState(false);

  const progressRef = useRef<HTMLInputElement>(null);
  const lyricRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const liked = currentTrack ? isLiked(currentTrack.id) : false;

  // Simulate playback progress
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (isPlaying && currentTrack) {
      timerRef.current = setInterval(() => {
        const current = useStore.getState().progress;
        const dur = useStore.getState().duration;
        const next = current + 1;
        if (next >= dur) {
          nextTrack();
          setProgress(0);
        } else {
          setProgress(next);
        }
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (currentTrack) {
      setDuration(currentTrack.duration);
      setProgress(0);
    }
  }, [currentTrack?.id]);

  useEffect(() => {
    if (!lyrics.length) return;
    const idx = lyrics.reduce((acc, line, i) => (line.time <= progress ? i : acc), 0);
    if (idx !== currentLyricIndex) {
      setCurrentLyricIndex(idx);
      lyricRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [progress, lyrics]);

  useEffect(() => {
    if (!sleepActive || !sleepEnd) return;
    const check = setInterval(() => {
      const remaining = sleepEnd - Date.now();
      if (remaining <= 0) {
        useStore.getState().setIsPlaying(false);
        setSleepActive(false);
        setSleepEnd(null);
        clearInterval(check);
        showToast('Sleep timer ended. Goodnight! 🌙', 'info');
      }
    }, 1000);
    return () => clearInterval(check);
  }, [sleepActive, sleepEnd]);

  const handleLike = useCallback(() => {
    if (!user) { setShowAuthModal(true); return; }
    setHeartAnimating(true);
    toggleLike(currentTrack?.id ?? '');
    setTimeout(() => setHeartAnimating(false), 600);
  }, [user, currentTrack, toggleLike]);

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setProgress(val);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    (e.target as HTMLInputElement).style.setProperty('--val', `${val}%`);
  };

  const activateSleep = () => {
    setSleepEnd(Date.now() + sleepMinutes * 60 * 1000);
    setSleepActive(true);
    setSleepModalOpen(false);
    showToast(`${t('sleepTimerSet', language)} (${sleepMinutes} min) 🌙`, 'success');
  };

  if (!showPlayerFull || !currentTrack) return null;

  const pct = duration > 0 ? (progress / duration) * 100 : 0;
  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat;

  const domColors = ['#1a0a2e', '#0a1a2e', '#1a1a0a', '#2e0a1a', '#0a2e1a', '#1a2e0a'];
  const colorIndex = parseInt(currentTrack.id) % domColors.length;
  const domColor = domColors[colorIndex] || '#1a0a2e';
  const bgGradient = `linear-gradient(180deg, ${domColor}ee 0%, #0d0d0d 50%, #000 100%)`;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col overflow-hidden"
      style={{ background: bgGradient }}
    >
      {/* ── Top Bar ── */}
      <div className="flex items-center justify-between px-5 pt-12 pb-2 flex-shrink-0">
        <button
          className="touch-target w-11 h-11 rounded-full glass flex items-center justify-center"
          onClick={() => setShowPlayerFull(false)}
        >
          <ChevronDown size={24} className="text-white" />
        </button>
        <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">
          {t('nowPlaying', language)}
        </p>
        <button className="touch-target w-11 h-11 rounded-full glass flex items-center justify-center">
          <Share2 size={18} className="text-white" />
        </button>
      </div>

      {/* ── Album Art ── */}
      <div className="flex justify-center px-8 pt-2 pb-4 flex-shrink-0">
        <div
          className="animate-float rounded-2xl overflow-hidden shadow-2xl"
          style={{
            width: '72vw', height: '72vw', maxWidth: 280, maxHeight: 280,
            boxShadow: `0 20px 50px ${domColor}88, 0 8px 30px rgba(0,0,0,0.8)`,
          }}
        >
          <img
            src={currentTrack.albumArt}
            alt={currentTrack.title}
            className="w-full h-full object-cover"
            onError={(ev) => { (ev.target as HTMLImageElement).src = '/images/default-album.jpg'; }}
          />
        </div>
      </div>

      {/* ── Track Info + Like ── */}
      <div className="flex items-center justify-between px-6 mb-3 flex-shrink-0">
        <div className="flex-1 min-w-0 mr-4">
          <h2 className="text-white font-bold text-xl leading-tight truncate">{currentTrack.title}</h2>
          <p className="text-white/55 text-sm mt-0.5 truncate">{currentTrack.artist}</p>
          {currentTrack.cached && (
            <span className="text-[#00FF66] text-xs flex items-center gap-1 mt-1">
              <CheckCircle size={10} /> {t('cached', language)}
            </span>
          )}
        </div>
        <button
          className={`touch-target w-12 h-12 flex items-center justify-center rounded-full ${heartAnimating ? 'animate-heartPop' : ''}`}
          onClick={handleLike}
          style={{ background: liked ? 'rgba(0,255,102,0.12)' : 'rgba(255,255,255,0.05)' }}
        >
          <Heart
            size={26}
            style={{
              color: liked ? '#00FF66' : 'rgba(255,255,255,0.6)',
              fill: liked ? '#00FF66' : 'none',
              filter: liked ? 'drop-shadow(0 0 8px rgba(0,255,102,0.8))' : 'none',
              transition: 'all 0.3s',
            }}
          />
        </button>
      </div>

      {/* ── Progress ── */}
      <div className="px-6 mb-2 flex-shrink-0">
        <input
          ref={progressRef}
          type="range"
          min={0}
          max={duration || 1}
          value={progress}
          onChange={handleProgressChange}
          className="progress-track w-full h-1 rounded-full cursor-pointer"
          style={{ '--val': `${pct}%` } as React.CSSProperties}
        />
        <div className="flex justify-between text-white/40 text-xs mt-1">
          <span>{formatTime(progress)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* ── Controls ── */}
      <div className="flex items-center justify-between px-5 mb-2 flex-shrink-0">
        <button
          className={`touch-target w-12 h-12 flex items-center justify-center rounded-full transition-all ${isShuffle ? 'text-[#00FF66]' : 'text-white/60'}`}
          onClick={toggleShuffle}
        >
          <Shuffle size={22} style={{ filter: isShuffle ? 'drop-shadow(0 0 6px rgba(0,255,102,0.8))' : 'none' }} />
        </button>
        <button className="touch-target w-12 h-12 flex items-center justify-center rounded-full text-white" onClick={prevTrack}>
          <SkipBack size={28} fill="white" />
        </button>
        <button
          className="touch-target w-16 h-16 rounded-full flex items-center justify-center shadow-2xl active:scale-95 transition-all"
          style={{ background: '#00FF66', boxShadow: '0 0 24px rgba(0,255,102,0.6), 0 0 48px rgba(0,255,102,0.3)' }}
          onClick={togglePlay}
        >
          {isPlaying
            ? <Pause size={28} className="text-black" fill="black" />
            : <Play size={28} className="text-black ml-1" fill="black" />
          }
        </button>
        <button className="touch-target w-12 h-12 flex items-center justify-center rounded-full text-white" onClick={nextTrack}>
          <SkipForward size={28} fill="white" />
        </button>
        <button
          className={`touch-target w-12 h-12 flex items-center justify-center rounded-full transition-all ${repeatMode !== 'none' ? 'text-[#00FF66]' : 'text-white/60'}`}
          onClick={cycleRepeat}
        >
          <RepeatIcon size={22} style={{ filter: repeatMode !== 'none' ? 'drop-shadow(0 0 6px rgba(0,255,102,0.8))' : 'none' }} />
        </button>
      </div>

      {/* ── Volume ── */}
      <div className="flex items-center gap-3 px-6 mb-2 flex-shrink-0">
        <button className="touch-target w-8 h-8 flex items-center justify-center" onClick={() => setVolume(0)}>
          <VolumeX size={16} className="text-white/40" />
        </button>
        <input
          type="range" min={0} max={100} value={volume}
          onChange={handleVolumeChange}
          className="volume-track flex-1 h-1 rounded-full"
          style={{ '--val': `${volume}%` } as React.CSSProperties}
        />
        <button className="touch-target w-8 h-8 flex items-center justify-center" onClick={() => setVolume(100)}>
          <Volume2 size={16} className="text-white/40" />
        </button>
      </div>

      {/* ── Action Bar ── */}
      <div className="flex items-center justify-around px-4 py-2 flex-shrink-0 border-t border-white/8">
        <button className="touch-target flex flex-col items-center gap-1 min-w-[60px]" onClick={() => setSleepModalOpen(true)}>
          <Clock size={20} className={sleepActive ? 'text-[#00FF66]' : 'text-white/60'} />
          <span className="text-white/50 text-[10px]">{t('sleep', language)}</span>
        </button>
        <button
          className="touch-target flex flex-col items-center gap-1 min-w-[60px]"
          onClick={() => { if (!user) setShowAuthModal(true); else setAddListModalOpen(true); }}
        >
          <Plus size={20} className="text-white/60" />
          <span className="text-white/50 text-[10px]">{t('addToList', language)}</span>
        </button>
        <button
          className="touch-target flex flex-col items-center gap-1 min-w-[60px]"
          onClick={() => { if (currentTrack) { addToQueue(currentTrack); showToast(t('addedToQueue', language), 'success'); } }}
        >
          <ListMusic size={20} className="text-white/60" />
          <span className="text-white/50 text-[10px]">{t('queue', language)}</span>
        </button>
      </div>

      {/* ── Drawer Tabs ── */}
      <div className="flex-1 flex flex-col min-h-0 border-t border-white/10">
        <div className="flex border-b border-white/8 flex-shrink-0">
          {(['lyrics', 'queue', 'more'] as DrawerTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setPlayerDrawerTab(tab)}
              className={`flex-1 py-3 text-sm font-semibold transition-all relative ${
                playerDrawerTab === tab ? 'text-[#00FF66] tab-active-underline' : 'text-white/40'
              }`}
            >
              {tab === 'lyrics' ? t('lyrics', language) : tab === 'queue' ? t('queue', language) : t('moreByArtist', language)}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {playerDrawerTab === 'lyrics' && (
            <div className="py-4 px-4">
              {lyricsLoading ? (
                <p className="text-center text-white/40 text-sm py-8">{t('loadingLyrics', language)}</p>
              ) : lyrics.length === 0 ? (
                <p className="text-center text-white/40 text-sm py-8">{t('noLyrics', language)}</p>
              ) : (
                <div className="space-y-4 pb-6">
                  {lyrics.map((line, i) => (
                    <div
                      key={i}
                      ref={(el) => { lyricRefs.current[i] = el; }}
                      className={`text-center leading-relaxed transition-all duration-300 cursor-pointer px-2 ${
                        i === currentLyricIndex ? 'lyric-active' : 'lyric-inactive'
                      }`}
                      onClick={() => setProgress(line.time)}
                    >
                      {line.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {playerDrawerTab === 'queue' && (
            <div className="py-2">
              <p className="px-4 py-2 text-white/40 text-xs uppercase tracking-wider">{t('upNext', language)}</p>
              {queue.map((track) => {
                const isActive = track.id === currentTrack.id;
                return (
                  <div
                    key={track.id}
                    className={`flex items-center gap-3 px-4 py-3 transition-all ${isActive ? 'bg-white/5' : 'active:bg-white/5'}`}
                    onClick={() => { useStore.getState().setCurrentTrack(track); useStore.getState().setIsPlaying(true); }}
                  >
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={track.albumArt} alt={track.title} className="w-full h-full object-cover"
                        onError={(ev) => { (ev.target as HTMLImageElement).src = '/images/default-album.jpg'; }} />
                      {isActive && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <div className="flex items-end gap-0.5 h-4">
                            <span className="wave-bar" /><span className="wave-bar" /><span className="wave-bar" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${isActive ? 'text-[#00FF66]' : 'text-white'}`}>{track.title}</p>
                      <p className="text-white/40 text-xs truncate">{track.artist}</p>
                    </div>
                    <span className="text-white/30 text-xs">{formatTime(track.duration)}</span>
                    {track.cached && <Download size={12} className="text-[#00FF66]" />}
                  </div>
                );
              })}
            </div>
          )}
          {playerDrawerTab === 'more' && (
            <div className="py-2 pb-6">
              <p className="px-4 py-2 text-white/40 text-xs uppercase tracking-wider">More by {currentTrack.artist}</p>
              {MOCK_TRACKS_EXPORT.map((track) => (
                <div
                  key={track.id}
                  className="flex items-center gap-3 px-4 py-3 active:bg-white/5 transition-all"
                  onClick={() => { useStore.getState().setCurrentTrack(track); useStore.getState().setIsPlaying(true); }}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={track.albumArt} alt={track.title} className="w-full h-full object-cover"
                      onError={(ev) => { (ev.target as HTMLImageElement).src = '/images/default-album.jpg'; }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{track.title}</p>
                    <p className="text-white/40 text-xs">{formatTime(track.duration)}</p>
                  </div>
                  <MoreHorizontal size={16} className="text-white/30" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sleep Timer Modal */}
      {sleepModalOpen && (
        <div className="absolute inset-0 z-10 flex items-end bg-black/70 backdrop-blur-sm">
          <div className="glass-dark w-full rounded-t-3xl p-6" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <Clock size={20} className="text-[#00FF66]" /> Sleep Timer
            </h3>
            <div className="flex gap-2 flex-wrap mb-5">
              {[15, 30, 45, 60, 90].map((min) => (
                <button
                  key={min}
                  onClick={() => setSleepMinutes(min)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${sleepMinutes === min ? 'bg-[#00FF66] text-black' : 'bg-white/10 text-white'}`}
                >
                  {min} min
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button className="flex-1 py-3.5 rounded-xl bg-white/10 text-white font-semibold" onClick={() => setSleepModalOpen(false)}>{t('cancel', language)}</button>
              <button className="flex-1 py-3.5 rounded-xl font-bold text-black" style={{ background: '#00FF66' }} onClick={activateSleep}>Start</button>
            </div>
          </div>
        </div>
      )}

      {/* Add to List Modal */}
      {addListModalOpen && (
        <div className="absolute inset-0 z-10 flex items-end bg-black/70 backdrop-blur-sm">
          <div className="glass-dark w-full rounded-t-3xl p-6" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <Plus size={20} className="text-[#00FF66]" /> Add to Playlist
            </h3>
            {(user?.playlists ?? []).length === 0
              ? <p className="text-white/40 text-sm text-center py-4">No playlists yet. Create one in your profile.</p>
              : user?.playlists.map((pl) => (
                <button key={pl.id} className="w-full text-left px-4 py-3 rounded-xl bg-white/5 text-white text-sm font-medium mb-2"
                  onClick={() => { showToast(`Added to "${pl.name}"`, 'success'); setAddListModalOpen(false); }}>
                  {pl.name}
                </button>
              ))
            }
            <button className="w-full mt-2 py-3.5 rounded-xl bg-white/10 text-white font-semibold" onClick={() => setAddListModalOpen(false)}>{t('cancel', language)}</button>
          </div>
        </div>
      )}
    </div>
  );
};
