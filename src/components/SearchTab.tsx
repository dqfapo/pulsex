import React, { useState, useCallback, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { MOCK_TRACKS_EXPORT, Track } from '../store/useStore';
import { t } from '../utils/i18n';
import { Search, X, Heart, Clock, Download, TrendingUp, Mic2 } from 'lucide-react';

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

const GENRES = [
  { name: 'Hip-Hop', color: '#FF6B6B', emoji: '🎤' },
  { name: 'Pop', color: '#FF9F43', emoji: '🎵' },
  { name: 'R&B', color: '#A29BFE', emoji: '🎶' },
  { name: 'Electronic', color: '#00CEC9', emoji: '🎧' },
  { name: 'Rock', color: '#FD79A8', emoji: '🎸' },
  { name: 'Jazz', color: '#FDCB6E', emoji: '🎷' },
  { name: 'Classical', color: '#74B9FF', emoji: '🎻' },
  { name: 'Latin', color: '#55EFC4', emoji: '💃' },
];

export const SearchTab: React.FC = () => {
  const {
    language, searchQuery, setSearchQuery, searchResults, setSearchResults,
    searchLoading, setSearchLoading, recentSearches, addRecentSearch,
    setCurrentTrack, setIsPlaying, isLiked, toggleLike, setShowPlayerFull,
  } = useStore();

  const [focused, setFocused] = useState(false);

  const doSearch = useCallback((q: string) => {
    if (!q.trim()) { setSearchResults([]); return; }
    setSearchLoading(true);
    setTimeout(() => {
      const lower = q.toLowerCase();
      const results = MOCK_TRACKS_EXPORT.filter(
        (t) => t.title.toLowerCase().includes(lower) || t.artist.toLowerCase().includes(lower) || t.album.toLowerCase().includes(lower)
      );
      setSearchResults(results);
      setSearchLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => doSearch(searchQuery), 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const handlePlay = (track: Track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
    setShowPlayerFull(true);
    addRecentSearch(track);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  const showResults = searchQuery.trim().length > 0;
  const showRecent = !showResults && recentSearches.length > 0;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-14 pb-3 flex-shrink-0">
        <h1 className="text-white font-bold text-2xl mb-4">{t('search', language)}</h1>

        {/* Search Bar */}
        <div
          className="flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-all"
          style={{
            background: focused ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.06)',
            border: focused ? '1px solid rgba(0,255,102,0.4)' : '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Search size={18} className="text-white/50 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder', language)}
            className="flex-1 bg-transparent text-white text-sm placeholder:text-white/30 outline-none"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
          {searchQuery && (
            <button onClick={clearSearch} className="touch-target w-6 h-6 flex items-center justify-center">
              <X size={16} className="text-white/50" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-nav">
        {/* Loading */}
        {searchLoading && (
          <div className="px-5 space-y-3 pt-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-2xl">
                <div className="w-12 h-12 rounded-xl skeleton flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 rounded-full skeleton w-3/4" />
                  <div className="h-2 rounded-full skeleton w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search Results */}
        {!searchLoading && showResults && (
          <div>
            <p className="px-5 py-2 text-white/40 text-xs uppercase tracking-wider">
              {searchResults.length} results
            </p>
            {searchResults.length === 0 ? (
              <div className="flex flex-col items-center py-12 px-5">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <Search size={28} className="text-white/30" />
                </div>
                <p className="text-white/50 text-base font-medium">{t('noResults', language)}</p>
                <p className="text-white/30 text-sm mt-1">Try different keywords</p>
              </div>
            ) : (
              <div className="space-y-1 px-2">
                {searchResults.map((track) => {
                  const liked = isLiked(track.id);
                  const { currentTrack, isPlaying } = useStore.getState();
                  const isActive = currentTrack?.id === track.id;
                  return (
                    <div
                      key={track.id}
                      className={`flex items-center gap-3 px-3 py-3 rounded-2xl transition-all ${isActive ? 'bg-white/8' : 'active:bg-white/5'}`}
                      onClick={() => handlePlay(track)}
                    >
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                        <img src={track.albumArt} alt={track.title} className="w-full h-full object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }} />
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
                        <p className="text-white/45 text-xs truncate">{track.artist} • {track.album}</p>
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
                })}
              </div>
            )}
          </div>
        )}

        {/* Recent Searches */}
        {showRecent && !searchLoading && (
          <div>
            <div className="flex items-center justify-between px-5 py-2">
              <p className="text-white/40 text-xs uppercase tracking-wider">{t('recentSearches', language)}</p>
              <button
                className="text-[#00FF66] text-xs font-medium"
                onClick={() => useStore.setState({ recentSearches: [] })}
              >
                Clear
              </button>
            </div>
            <div className="space-y-1 px-2">
              {recentSearches.map((track) => (
                <div
                  key={track.id}
                  className="flex items-center gap-3 px-3 py-3 rounded-2xl active:bg-white/5 transition-all"
                  onClick={() => handlePlay(track)}
                >
                  <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
                    <img src={track.albumArt} alt={track.title} className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{track.title}</p>
                    <p className="text-white/40 text-xs">{track.artist}</p>
                  </div>
                  <Clock size={14} className="text-white/25 flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Default: Browse Genres */}
        {!showResults && !showRecent && !searchLoading && (
          <div className="px-5 pt-2">
            <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <TrendingUp size={18} className="text-[#00FF66]" /> Browse Genres
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {GENRES.map((genre) => (
                <button
                  key={genre.name}
                  className="relative rounded-2xl overflow-hidden p-4 text-left active:opacity-80 transition-all"
                  style={{ background: `linear-gradient(135deg, ${genre.color}40, ${genre.color}20)`, border: `1px solid ${genre.color}30`, minHeight: 80 }}
                  onClick={() => { setSearchQuery(genre.name); }}
                >
                  <span className="text-2xl">{genre.emoji}</span>
                  <p className="text-white font-bold text-sm mt-1">{genre.name}</p>
                  <div
                    className="absolute bottom-0 right-0 w-12 h-12 rounded-full opacity-20"
                    style={{ background: genre.color, transform: 'translate(20%, 20%)' }}
                  />
                </button>
              ))}
            </div>

            {/* Local yt-dlp banner */}
            <div
              className="mt-5 rounded-2xl p-4"
              style={{ background: 'rgba(0,255,102,0.06)', border: '1px solid rgba(0,255,102,0.15)' }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Mic2 size={14} className="text-[#00FF66]" />
                <span className="text-[#00FF66] text-xs font-bold">LOCAL ENGINE ACTIVE</span>
              </div>
              <p className="text-white/50 text-xs leading-relaxed">
                All audio is extracted locally via yt-dlp on your device. Zero server-side IP exposure.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
