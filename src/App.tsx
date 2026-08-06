import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { TermsModal } from './components/TermsModal';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { MiniPlayer } from './components/MiniPlayer';
import { SpotifyPlayerUI } from './components/SpotifyPlayerUI';
import { Toast } from './components/Toast';
import { HomeTab } from './components/HomeTab';
import { SearchTab } from './components/SearchTab';
import { LibraryTab } from './components/LibraryTab';
import { ProfileTab } from './components/ProfileTab';
import { AdminTab } from './components/AdminTab';

const App: React.FC = () => {
  const {
    activeTab, showTermsModal, showAuthModal, showPlayerFull,
    isRTL, currentTrack,
  } = useStore();

  // Set dir on document
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = isRTL ? 'ar' : 'en';
  }, [isRTL]);

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden select-none"
      style={{ background: '#000', maxWidth: '100vw' }}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Background ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,255,102,0.04) 0%, transparent 60%)',
        }}
      />

      {/* Tab Content */}
      <div className="flex-1 relative overflow-hidden">
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{ opacity: activeTab === 'home' ? 1 : 0, pointerEvents: activeTab === 'home' ? 'auto' : 'none' }}
        >
          <HomeTab />
        </div>
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{ opacity: activeTab === 'search' ? 1 : 0, pointerEvents: activeTab === 'search' ? 'auto' : 'none' }}
        >
          <SearchTab />
        </div>
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{ opacity: activeTab === 'library' ? 1 : 0, pointerEvents: activeTab === 'library' ? 'auto' : 'none' }}
        >
          <LibraryTab />
        </div>
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{ opacity: activeTab === 'profile' ? 1 : 0, pointerEvents: activeTab === 'profile' ? 'auto' : 'none' }}
        >
          <ProfileTab />
        </div>
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{ opacity: activeTab === 'admin' ? 1 : 0, pointerEvents: activeTab === 'admin' ? 'auto' : 'none' }}
        >
          <AdminTab />
        </div>
      </div>

      {/* Mini Player (above bottom nav) */}
      {currentTrack && !showPlayerFull && (
        <div className="flex-shrink-0" style={{ paddingBottom: 'calc(64px + env(safe-area-inset-bottom, 0px))' }}>
          <MiniPlayer />
        </div>
      )}

      {/* Bottom Nav */}
      <BottomNav />

      {/* Full Screen Player */}
      <SpotifyPlayerUI />

      {/* Modals */}
      {showTermsModal && <TermsModal />}
      {showAuthModal && <AuthModal />}

      {/* Toast */}
      <Toast />
    </div>
  );
};

export default App;
