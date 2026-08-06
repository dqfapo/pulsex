import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { t } from '../utils/i18n';
import {
  User, Heart, ListMusic, LogOut, Globe,
  MessageSquare, ChevronRight, Crown, Ticket, Send,
} from 'lucide-react';

export const ProfileTab: React.FC = () => {
  const {
    user, language, isAuthenticated, setShowAuthModal,
    signOut, toggleLanguage, showToast, addTicket, tickets,
  } = useStore();

  const [showTicketForm, setShowTicketForm] = useState(false);
  const [showMyTickets, setShowMyTickets] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  const submitTicket = () => {
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    addTicket({
      id: Date.now().toString(),
      userId: user?.id ?? '',
      username: user?.username ?? '',
      subject: ticketSubject.trim(),
      message: ticketMessage.trim(),
      status: 'open',
      createdAt: Date.now(),
    });
    setTicketSubject('');
    setTicketMessage('');
    setShowTicketForm(false);
    showToast(t('ticketSent', language), 'success');
  };

  const myTickets = tickets.filter((t) => t.userId === user?.id);

  if (!isAuthenticated) {
    return (
      <div className="h-full flex flex-col overflow-hidden">
        <div className="px-5 pt-14 pb-4 flex-shrink-0">
          <h1 className="text-white font-bold text-2xl">{t('profile', language)}</h1>
        </div>
        <div className="flex-1 flex items-center justify-center px-6 pb-nav">
          <div
            className="w-full max-w-sm rounded-3xl p-6 text-center"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-5">
              <User size={36} className="text-white/30" />
            </div>
            <h3 className="text-white font-bold text-xl mb-2">{t('joinPulseX', language)}</h3>
            <p className="text-white/50 text-sm leading-relaxed mb-6">{t('signInToUnlock', language)}</p>
            <button
              className="w-full py-4 rounded-2xl font-bold text-black text-base"
              style={{ background: '#00FF66', boxShadow: '0 0 20px rgba(0,255,102,0.5)' }}
              onClick={() => setShowAuthModal(true)}
            >
              {t('signIn', language)}
            </button>
            <p className="text-white/30 text-xs mt-4 footer-sweep py-1">{t('footer', language)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 pt-14 pb-4 flex-shrink-0">
        <h1 className="text-white font-bold text-2xl">{t('profile', language)}</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-nav">
        {/* Avatar */}
        <div className="flex flex-col items-center px-5 pb-6">
          <div className="relative mb-3">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold"
              style={{ background: 'linear-gradient(135deg, #00FF66, #00AA44)', color: 'black' }}
            >
              {user?.username?.[0]?.toUpperCase() ?? 'U'}
            </div>
            {user?.isAdmin && (
              <div
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: '#FFD700' }}
              >
                <Crown size={14} className="text-black" />
              </div>
            )}
          </div>
          <h2 className="text-white font-bold text-xl">{user?.username}</h2>
          {user?.email && <p className="text-white/40 text-sm mt-0.5">{user.email}</p>}
          {user?.isAdmin && (
            <span
              className="mt-2 px-3 py-1 rounded-full text-xs font-bold"
              style={{ background: 'rgba(255,215,0,0.15)', color: '#FFD700', border: '1px solid rgba(255,215,0,0.3)' }}
            >
              MASTER ADMIN
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mx-5 mb-5">
          {[
            { label: t('likedSongs', language), value: user?.likedSongs.length ?? 0, icon: Heart },
            { label: 'Playlists', value: user?.playlists.length ?? 0, icon: ListMusic },
            { label: 'Tickets', value: myTickets.length, icon: Ticket },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl p-3 text-center"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <Icon size={16} className="text-[#00FF66] mx-auto mb-1" />
              <p className="text-white font-bold text-lg">{value}</p>
              <p className="text-white/40 text-[10px] leading-tight">{label}</p>
            </div>
          ))}
        </div>

        {/* Menu Items */}
        <div className="mx-5 space-y-2">
          {/* Language */}
          <button
            className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all active:opacity-70"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
            onClick={toggleLanguage}
          >
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Globe size={18} className="text-blue-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-white font-semibold text-sm">{t('settings', language)}</p>
              <p className="text-white/40 text-xs">{language === 'en' ? 'Switch to Arabic' : 'Switch to English'}</p>
            </div>
            <span className="text-white/60 text-sm">{t('switchLanguage', language)}</span>
          </button>

          {/* Submit Ticket */}
          <button
            className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all active:opacity-70"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
            onClick={() => setShowTicketForm(true)}
          >
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <MessageSquare size={18} className="text-purple-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-white font-semibold text-sm">{t('submitTicket', language)}</p>
              <p className="text-white/40 text-xs">Report issues or ask questions</p>
            </div>
            <ChevronRight size={16} className="text-white/30" />
          </button>

          {/* My Tickets */}
          {myTickets.length > 0 && (
            <button
              className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all active:opacity-70"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
              onClick={() => setShowMyTickets(true)}
            >
              <div className="w-9 h-9 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <Ticket size={18} className="text-orange-400" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-white font-semibold text-sm">{t('myTickets', language)}</p>
                <p className="text-white/40 text-xs">{myTickets.length} tickets</p>
              </div>
              {myTickets.some((t) => t.status === 'replied') && (
                <div className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
              )}
              <ChevronRight size={16} className="text-white/30" />
            </button>
          )}

          {/* Sign Out */}
          <button
            className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all active:opacity-70 mt-4"
            style={{ background: 'rgba(255,60,60,0.08)', border: '1px solid rgba(255,60,60,0.2)' }}
            onClick={signOut}
          >
            <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center">
              <LogOut size={18} className="text-red-400" />
            </div>
            <span className="text-red-400 font-semibold text-sm">{t('signOut', language)}</span>
          </button>
        </div>

        <p className="text-center text-white/20 text-xs py-5 footer-sweep">{t('footer', language)}</p>
      </div>

      {/* Submit Ticket Modal */}
      {showTicketForm && (
        <div className="absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm">
          <div className="glass-dark w-full rounded-t-3xl p-6" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <MessageSquare size={18} className="text-[#00FF66]" /> {t('submitTicket', language)}
            </h3>
            <div className="space-y-3 mb-5">
              <input
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder={t('subject', language)}
                className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50"
              />
              <textarea
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder={t('message', language)}
                rows={4}
                className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50 resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button className="flex-1 py-3.5 rounded-xl bg-white/10 text-white font-semibold" onClick={() => setShowTicketForm(false)}>
                {t('cancel', language)}
              </button>
              <button
                className="flex-1 py-3.5 rounded-xl font-bold text-black flex items-center justify-center gap-2"
                style={{ background: '#00FF66' }}
                onClick={submitTicket}
              >
                <Send size={16} /> {t('send', language)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* My Tickets Modal */}
      {showMyTickets && (
        <div className="absolute inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm">
          <div className="flex items-center gap-3 px-5 pt-14 pb-4">
            <button onClick={() => setShowMyTickets(false)} className="touch-target w-9 h-9 rounded-full glass flex items-center justify-center">
              <ChevronRight size={20} className="text-white rotate-180" />
            </button>
            <h2 className="text-white font-bold text-lg">{t('myTickets', language)}</h2>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-nav space-y-3">
            {myTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-2xl p-4"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white font-semibold text-sm truncate flex-1 mr-2">{ticket.subject}</p>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      ticket.status === 'open' ? 'bg-yellow-500/20 text-yellow-400' :
                      ticket.status === 'replied' ? 'bg-[#00FF66]/20 text-[#00FF66]' :
                      'bg-white/10 text-white/40'
                    }`}
                  >
                    {t(ticket.status as 'open' | 'replied' | 'closed', language)}
                  </span>
                </div>
                <p className="text-white/50 text-xs leading-relaxed mb-2">{ticket.message}</p>
                {ticket.reply && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <p className="text-[#00FF66] text-xs font-bold mb-1">Admin Reply:</p>
                    <p className="text-white/70 text-sm leading-relaxed">{ticket.reply}</p>
                  </div>
                )}
                <p className="text-white/25 text-[10px] mt-2">{new Date(ticket.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
