import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { MOCK_TRACKS_EXPORT, Track } from '../store/useStore';
import { t } from '../utils/i18n';
import { Heart, ListMusic, Download, Play, Plus, Trash2 } from 'lucide-react';

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

type LibTab = 'liked' | 'playlists' | 'cached';

export const LibraryTab: React.FC = () => {
  const {
    user, language, setCurrentTrack, setIsPlaying, setShowPlayerFull,
    toggleLike, showToast, setShowAuthModal,
  } = useStore();

  const [activeTab, setActiveTab] = useState<LibTab>('liked');
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [playlistName, setPlaylistName] = useState('');

  const likedTracks = MOCK_TRACKS_EXPORT.filter((t) => user?.likedSongs.includes(t.id));
  const cachedTracks = MOCK_TRACKS_EXPORT.filter((t) => t.cached);

  if (!user) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-6 pb-nav">
        <div
          className="w-full max-w-sm rounded-3xl p-6 text-center"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="w-16 h-16 rounded-full bg-[#00FF66]/10 border border-[#00FF66]/20 flex items-center justify-center mx-auto mb-4">
            <ListMusic size={28} className="text-[#00FF66]" />
          </div>
          <h3 className="text-white font-bold text-lg mb-2">{t('joinPulseX', language)}</h3>
          <p className="text-white/50 text-sm leading-relaxed mb-5">{t('signInToUnlock', language)}</p>
          <button
            className="w-full py-3.5 rounded-2xl font-bold text-black text-base"
            style={{ background: '#00FF66', boxShadow: '0 0 20px rgba(0,255,102,0.4)' }}
            onClick={() => setShowAuthModal(true)}
          >
            {t('signIn', language)}
          </button>
        </div>
      </div>
    );
  }

  const createPlaylist = () => {
    if (!playlistName.trim()) return;
    const updatedUser = {
      ...user,
      playlists: [...user.playlists, { id: Date.now().toString(), name: playlistName.trim(), tracks: [] }],
    };
    useStore.getState().setUser(updatedUser);
    setPlaylistName('');
    setShowCreatePlaylist(false);
    showToast('Playlist created!', 'success');
  };

  const handlePlay = (track: Track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
    setShowPlayerFull(true);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-14 pb-3 flex-shrink-0">
        <h1 className="text-white font-bold text-2xl mb-4">{t('library', language)}</h1>

        {/* Tabs */}
        <div className="flex gap-2">
          {(['liked', 'playlists', 'cached'] as LibTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-[#00FF66] text-black'
                  : 'bg-white/8 text-white/60'
              }`}
            >
              {tab === 'liked' ? t('likedSongs', language) : tab === 'playlists' ? 'Playlists' : 'Cached'}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-nav">
        {/* Liked Songs */}
        {activeTab === 'liked' && (
          <div>
            {likedTracks.length === 0 ? (
              <div className="flex flex-col items-center py-12 px-5">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <Heart size={28} className="text-white/30" />
                </div>
                <p className="text-white/50 text-base font-medium">{t('noLikedSongs', language)}</p>
                <p className="text-white/30 text-sm mt-1">Tap the heart icon on any track</p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between px-5 py-3">
                  <p className="text-white/40 text-sm">{likedTracks.length} songs</p>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#00FF66] text-black text-sm font-bold"
                    onClick={() => { if (likedTracks[0]) handlePlay(likedTracks[0]); }}
                  >
                    <Play size={14} fill="black" /> Play All
                  </button>
                </div>
                <div className="space-y-1 px-2">
                  {likedTracks.map((track) => (
                    <div
                      key={track.id}
                      className="flex items-center gap-3 px-3 py-3 rounded-2xl active:bg-white/5 transition-all"
                      onClick={() => handlePlay(track)}
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                        <img src={track.albumArt} alt={track.title} className="w-full h-full object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{track.title}</p>
                        <p className="text-white/40 text-xs">{track.artist}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-white/30 text-xs">{formatTime(track.duration)}</span>
                        <button
                          className="touch-target w-8 h-8 flex items-center justify-center"
                          onClick={(e) => { e.stopPropagation(); toggleLike(track.id); }}
                        >
                          <Heart size={16} style={{ color: '#00FF66', fill: '#00FF66' }} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Playlists */}
        {activeTab === 'playlists' && (
          <div className="px-4 pt-2">
            <button
              className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl mb-3 transition-all active:opacity-70"
              style={{ background: 'rgba(0,255,102,0.08)', border: '1px dashed rgba(0,255,102,0.3)' }}
              onClick={() => setShowCreatePlaylist(true)}
            >
              <div className="w-10 h-10 rounded-xl bg-[#00FF66]/20 flex items-center justify-center">
                <Plus size={20} className="text-[#00FF66]" />
              </div>
              <span className="text-[#00FF66] font-semibold text-sm">Create Playlist</span>
            </button>

            {user.playlists.length === 0 && (
              <div className="text-center py-8">
                <p className="text-white/40 text-sm">No playlists yet</p>
              </div>
            )}
            {user.playlists.map((pl) => (
              <div
                key={pl.id}
                className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white/4 mb-2 active:bg-white/8"
                style={{ border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <ListMusic size={20} className="text-white/40" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm">{pl.name}</p>
                  <p className="text-white/40 text-xs">{pl.tracks.length} tracks</p>
                </div>
                <button
                  className="touch-target w-8 h-8 flex items-center justify-center"
                  onClick={() => {
                    const updatedPlaylists = user.playlists.filter((p) => p.id !== pl.id);
                    useStore.getState().setUser({ ...user, playlists: updatedPlaylists });
                  }}
                >
                  <Trash2 size={14} className="text-white/30" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Cached */}
        {activeTab === 'cached' && (
          <div>
            <div className="flex items-center gap-2 mx-5 mt-2 mb-4 px-4 py-3 rounded-2xl"
              style={{ background: 'rgba(0,255,102,0.06)', border: '1px solid rgba(0,255,102,0.15)' }}>
              <Download size={14} className="text-[#00FF66]" />
              <p className="text-white/60 text-xs">Offline tracks cached on your device</p>
            </div>
            {cachedTracks.length === 0 ? (
              <div className="text-center py-8 px-5">
                <p className="text-white/40 text-sm">No cached tracks yet</p>
                <p className="text-white/25 text-xs mt-1">Tracks cache automatically when played</p>
              </div>
            ) : (
              <div className="space-y-1 px-2">
                {cachedTracks.map((track) => (
                  <div
                    key={track.id}
                    className="flex items-center gap-3 px-3 py-3 rounded-2xl active:bg-white/5 transition-all"
                    onClick={() => handlePlay(track)}
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={track.albumArt} alt={track.title} className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-album.jpg'; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{track.title}</p>
                      <p className="text-white/40 text-xs">{track.artist}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Download size={12} className="text-[#00FF66]" />
                      <span className="text-white/30 text-xs">{formatTime(track.duration)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Playlist Modal */}
      {showCreatePlaylist && (
        <div className="absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm">
          <div className="glass-dark w-full rounded-t-3xl p-6" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 className="text-white font-bold text-lg mb-4">Create Playlist</h3>
            <input
              type="text"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              placeholder="Playlist name"
              className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50 mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button className="flex-1 py-3.5 rounded-xl bg-white/10 text-white font-semibold" onClick={() => setShowCreatePlaylist(false)}>
                {t('cancel', language)}
              </button>
              <button
                className="flex-1 py-3.5 rounded-xl font-bold text-black"
                style={{ background: '#00FF66' }}
                onClick={createPlaylist}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
