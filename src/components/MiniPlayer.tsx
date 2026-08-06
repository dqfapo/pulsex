import React from 'react';
import { useStore } from '../store/useStore';
import { Play, Pause, SkipForward, Heart } from 'lucide-react';

export const MiniPlayer: React.FC = () => {
  const {
    currentTrack, isPlaying, togglePlay, nextTrack,
    setShowPlayerFull, toggleLike, isLiked, progress, duration,
  } = useStore();

  if (!currentTrack) return null;

  const liked = isLiked(currentTrack.id);
  const pct = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div
      className="glass-dark mx-2 mb-1 rounded-2xl overflow-hidden"
      style={{ border: '1px solid rgba(255,255,255,0.1)' }}
      onClick={() => setShowPlayerFull(true)}
    >
      {/* Progress bar on top */}
      <div className="h-0.5 bg-white/10">
        <div
          className="h-full transition-all"
          style={{ width: `${pct}%`, background: '#00FF66' }}
        />
      </div>

      <div className="flex items-center gap-3 px-4 py-3">
        {/* Album art */}
        <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0">
          <img
            src={currentTrack.albumArt}
            alt={currentTrack.title}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }}
          />
          {isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <div className="flex items-end gap-0.5 h-4">
                <span className="wave-bar" />
                <span className="wave-bar" />
                <span className="wave-bar" />
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm truncate">{currentTrack.title}</p>
          <p className="text-white/50 text-xs truncate">{currentTrack.artist}</p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            className="touch-target w-11 h-11 flex items-center justify-center"
            onClick={() => toggleLike(currentTrack.id)}
          >
            <Heart
              size={20}
              className="transition-all duration-300"
              style={{ color: liked ? '#00FF66' : 'rgba(255,255,255,0.6)', fill: liked ? '#00FF66' : 'none' }}
            />
          </button>
          <button
            className="touch-target w-11 h-11 flex items-center justify-center"
            onClick={() => togglePlay()}
          >
            {isPlaying
              ? <Pause size={22} className="text-white" fill="white" />
              : <Play size={22} className="text-white" fill="white" />
            }
          </button>
          <button
            className="touch-target w-11 h-11 flex items-center justify-center"
            onClick={() => nextTrack()}
          >
            <SkipForward size={20} className="text-white/70" />
          </button>
        </div>
      </div>
    </div>
  );
};
