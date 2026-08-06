import React from 'react';
import { useStore } from '../store/useStore';
import { t } from '../utils/i18n';
import { Home, Search, Library, User, Crown } from 'lucide-react';

type Tab = 'home' | 'search' | 'library' | 'profile' | 'admin';

const NAV_ITEMS: { id: Tab; icon: React.FC<{ size: number; className?: string }>; labelKey: string }[] = [
  { id: 'home', icon: Home, labelKey: 'home' },
  { id: 'search', icon: Search, labelKey: 'search' },
  { id: 'library', icon: Library, labelKey: 'library' },
  { id: 'profile', icon: User, labelKey: 'profile' },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, language, user, isRTL } = useStore();

  const items = user?.isAdmin
    ? [...NAV_ITEMS, { id: 'admin' as Tab, icon: Crown, labelKey: 'admin' }]
    : NAV_ITEMS;

  return (
    <div
      className="absolute bottom-0 left-0 right-0 glass-dark z-40"
      style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center justify-around px-1 pt-2 pb-2">
        {items.map(({ id, icon: Icon, labelKey }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              className="flex-1 flex flex-col items-center gap-1 py-1 touch-target min-h-[52px] min-w-[48px] transition-all"
              onClick={() => setActiveTab(id)}
            >
              <div className={`relative p-1.5 rounded-xl transition-all ${isActive ? 'bg-[#00FF66]/15' : ''}`}>
                <Icon
                  size={22}
                  className={`transition-all ${isActive ? '' : 'text-white/40'}`}
                  style={isActive ? { color: '#00FF66', filter: 'drop-shadow(0 0 6px rgba(0,255,102,0.7))' } : {}}
                />
                {id === 'admin' && (
                  <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-yellow-400 rounded-full" />
                )}
              </div>
              <span
                className={`text-[10px] font-semibold transition-all ${isActive ? 'text-[#00FF66]' : 'text-white/35'}`}
                style={isActive ? { textShadow: '0 0 8px rgba(0,255,102,0.6)' } : {}}
              >
                {t(labelKey as Parameters<typeof t>[0], language)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
