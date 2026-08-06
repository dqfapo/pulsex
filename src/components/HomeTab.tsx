import React from 'react';
import { useStore, Track } from '../store/useStore';
import { MOCK_TRACKS_EXPORT } from '../store/useStore';
import { t } from '../utils/i18n';
import { Play, Heart, Download, TrendingUp, Zap } from 'lucide-react';

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

const TrackCard: React.FC<{ track: Track; size?: 'sm' | 'lg' }> = ({ track, size = 'sm' }) => {
  const { setCurrentTrack, setIsPlaying, isLiked, toggleLike, setShowPlayerFull } = useStore();

  const handlePlay = () => {
    setCurrentTrack(track);
    setIsPlaying(true);
    setShowPlayerFull(true);
  };

  const liked = isLiked(track.id);
  const w = size === 'lg' ? 'w-40' : 'w-36';

  return (
    <div className={`flex-shrink-0 ${w} animate-fadeInUp`}>
      <div
        className="relative rounded-2xl overflow-hidden mb-2.5"
        style={{ width: '100%', paddingBottom: '100%' }}
        onClick={handlePlay}
      >
        <img
          src={track.albumArt}
          alt={track.title}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent" />

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-end justify-between p-2.5">
          <div className="flex gap-1.5">
            {track.cached && (
              <span className="bg-[#00FF66]/20 rounded-md px-1.5 py-0.5 text-[#00FF66] text-[9px] font-bold flex items-center gap-0.5">
                <Download size={8} /> OFF
              </span>
            )}
          </div>
          <div
            className="w-8 h-8 rounded-full bg-[#00FF66] flex items-center justify-center shadow-lg"
            onClick={(e) => { e.stopPropagation(); handlePlay(); }}
          >
            <Play size={14} className="text-black ml-0.5" fill="black" />
          </div>
        </div>
      </div>
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0 flex-1">
          <p className="text-white text-xs font-semibold leading-tight truncate">{track.title}</p>
          <p className="text-white/50 text-[11px] mt-0.5 truncate">{track.artist}</p>
        </div>
        <button
          className="touch-target w-7 h-7 flex items-center justify-center flex-shrink-0 mt-0.5"
          onClick={(e) => { e.stopPropagation(); toggleLike(track.id); }}
        >
          <Heart
            size={14}
            style={{ color: liked ? '#00FF66' : 'rgba(255,255,255,0.4)', fill: liked ? '#00FF66' : 'none' }}
          />
        </button>
      </div>
    </div>
  );
};

const TrackRow: React.FC<{ track: Track; index: number }> = ({ track, index }) => {
  const { setCurrentTrack, setIsPlaying, currentTrack, isPlaying, isLiked, toggleLike, setShowPlayerFull } = useStore();
  const isActive = currentTrack?.id === track.id;
  const liked = isLiked(track.id);

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${isActive ? 'bg-white/8' : 'active:bg-white/5'}`}
      onClick={() => { setCurrentTrack(track); setIsPlaying(true); setShowPlayerFull(true); }}
    >
      <span className="text-white/30 text-sm w-5 text-center flex-shrink-0">{index + 1}</span>
      <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0">
        <img
          src={track.albumArt}
          alt={track.title}
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }}
        />
        {isActive && isPlaying && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="flex items-end gap-0.5 h-4">
              <span className="wave-bar" /><span className="wave-bar" /><span className="wave-bar" />
            </div>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${isActive ? 'text-[#00FF66]' : 'text-white'}`}>{track.title}</p>
        <p className="text-white/45 text-xs truncate">{track.artist}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {track.cached && <Download size={12} className="text-[#00FF66]" />}
        <span className="text-white/30 text-xs">{formatTime(track.duration)}</span>
        <button
          className="touch-target w-8 h-8 flex items-center justify-center"
          onClick={(e) => { e.stopPropagation(); toggleLike(track.id); }}
        >
          <Heart size={15} style={{ color: liked ? '#00FF66' : 'rgba(255,255,255,0.3)', fill: liked ? '#00FF66' : 'none' }} />
        </button>
      </div>
    </div>
  );
};

export const HomeTab: React.FC = () => {
  const { language, broadcasts } = useStore();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('goodMorning', language) : hour < 17 ? t('goodAfternoon', language) : t('goodEvening', language);

  const activeBroadcasts = broadcasts.filter((b) => b.isActive && b.expiresAt > Date.now());

  return (
    <div className="h-full overflow-y-auto pb-nav">
      {/* Header */}
      <div className="px-5 pt-14 pb-4">
        <div className="flex items-center justify-between mb-1">
          <div>
            <p className="text-white/50 text-sm">{greeting}</p>
            <h1 className="text-white font-bold text-2xl mt-0.5">PulseX</h1>
          </div>
          <div className="relative">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #00FF66, #00CC52)' }}
            >
              <Zap size={20} className="text-black" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#00FF66] rounded-full border-2 border-black" />
          </div>
        </div>
      </div>

      {/* Active Broadcasts */}
      {activeBroadcasts.map((b) => (
        <div
          key={b.id}
          className="mx-4 mb-4 rounded-2xl p-4"
          style={{ background: 'rgba(0,255,102,0.08)', border: '1px solid rgba(0,255,102,0.25)' }}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
            <span className="text-[#00FF66] text-xs font-bold uppercase tracking-wider">Live Update</span>
          </div>
          <p className="text-white/90 text-sm leading-relaxed">{b.message}</p>
        </div>
      ))}

      {/* Featured */}
      <div className="px-5 mb-6">
        <div
          className="relative rounded-3xl overflow-hidden"
          style={{ height: 180 }}
          onClick={() => {
            useStore.getState().setCurrentTrack(MOCK_TRACKS_EXPORT[0]);
            useStore.getState().setIsPlaying(true);
            useStore.getState().setShowPlayerFull(true);
          }}
        >
          <img
            src={MOCK_TRACKS_EXPORT[0].albumArt}
            alt="Featured"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          <div className="absolute inset-0 p-5 flex flex-col justify-end">
            <span className="text-[#00FF66] text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
              <TrendingUp size={10} /> {t('featured', language)}
            </span>
            <h3 className="text-white font-bold text-xl leading-tight">{MOCK_TRACKS_EXPORT[0].title}</h3>
            <p className="text-white/60 text-sm">{MOCK_TRACKS_EXPORT[0].artist}</p>
            <div className="mt-3">
              <button
                className="px-5 py-2 rounded-full font-bold text-black text-sm flex items-center gap-2"
                style={{ background: '#00FF66' }}
              >
                <Play size={14} fill="black" /> Play Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Trending */}
      <div className="mb-6">
        <div className="flex items-center justify-between px-5 mb-3">
          <h2 className="text-white font-bold text-lg">{t('trending', language)}</h2>
          <button className="text-[#00FF66] text-sm font-medium">See all</button>
        </div>
        <div className="flex gap-3 px-5 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
          {MOCK_TRACKS_EXPORT.slice(0, 5).map((track) => (
            <TrackCard key={track.id} track={track} size="lg" />
          ))}
        </div>
      </div>

      {/* New Releases */}
      <div className="mb-6">
        <div className="flex items-center justify-between px-5 mb-3">
          <h2 className="text-white font-bold text-lg">{t('newReleases', language)}</h2>
          <button className="text-[#00FF66] text-sm font-medium">See all</button>
        </div>
        <div className="flex gap-3 px-5 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
          {MOCK_TRACKS_EXPORT.slice(3).map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>
      </div>

      {/* Top Charts */}
      <div className="mb-6">
        <div className="flex items-center justify-between px-5 mb-3">
          <h2 className="text-white font-bold text-lg">{t('topCharts', language)}</h2>
          <button className="text-[#00FF66] text-sm font-medium">See all</button>
        </div>
        <div className="space-y-1">
          {MOCK_TRACKS_EXPORT.slice(0, 6).map((track, i) => (
            <TrackRow key={track.id} track={track} index={i} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pt-2 pb-4">
        <p className="text-center text-white/25 text-xs footer-sweep py-1">{t('footer', language)}</p>
      </div>
    </div>
  );
};
