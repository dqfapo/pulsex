import React, { useState } from 'react';
import { useStore, Ticket } from '../store/useStore';
import { t } from '../utils/i18n';
import {
  Crown, Megaphone, MessageSquare, Plus, Send,
  Trash2, ChevronRight, Radio, Shield,
} from 'lucide-react';

export const AdminTab: React.FC = () => {
  const {
    user, language, broadcasts, addBroadcast, deleteBroadcast,
    tickets, replyTicket, closeTicket, showToast,
  } = useStore();

  const [activeSection, setActiveSection] = useState<'broadcasts' | 'tickets'>('broadcasts');
  const [showBroadcastForm, setShowBroadcastForm] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastDuration, setBroadcastDuration] = useState(60);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [replyText, setReplyText] = useState('');

  if (!user?.isAdmin) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-6 pb-nav">
        <Shield size={48} className="text-white/20 mb-4" />
        <p className="text-white/40 text-base text-center">Admin access required</p>
      </div>
    );
  }

  const publishBroadcast = () => {
    if (!broadcastMsg.trim()) return;
    const now = Date.now();
    addBroadcast({
      id: now.toString(),
      message: broadcastMsg.trim(),
      createdAt: now,
      expiresAt: now + broadcastDuration * 60 * 1000,
      isActive: true,
    });
    setBroadcastMsg('');
    setShowBroadcastForm(false);
    showToast(t('broadcastPublished', language), 'success');
  };

  const handleReply = () => {
    if (!selectedTicket || !replyText.trim()) return;
    replyTicket(selectedTicket.id, replyText.trim());
    setReplyText('');
    setSelectedTicket(null);
    showToast('Reply sent!', 'success');
  };

  const activeBroadcasts = broadcasts.filter((b) => b.isActive && b.expiresAt > Date.now());
  const openTickets = tickets.filter((t) => t.status === 'open');
  const repliedTickets = tickets.filter((t) => t.status === 'replied');
  const closedTickets = tickets.filter((t) => t.status === 'closed');

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div
        className="px-5 pt-14 pb-4 flex-shrink-0"
        style={{ background: 'linear-gradient(180deg, rgba(255,215,0,0.08) 0%, transparent 100%)' }}
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
            <Crown size={20} className="text-yellow-400" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl">{t('adminDashboard', language)}</h1>
            <p className="text-white/40 text-xs">Master Admin: {user.username}</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: 'Active Broadcasts', value: activeBroadcasts.length, color: '#00FF66' },
            { label: 'Open Tickets', value: openTickets.length, color: '#FF6B6B' },
            { label: 'Resolved', value: closedTickets.length, color: '#74B9FF' },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="rounded-2xl p-3 text-center"
              style={{ background: `${color}12`, border: `1px solid ${color}25` }}
            >
              <p className="font-bold text-xl" style={{ color }}>{value}</p>
              <p className="text-white/40 text-[10px] leading-tight mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Section Tabs */}
        <div className="flex bg-white/5 rounded-2xl p-1">
          {(['broadcasts', 'tickets'] as const).map((section) => (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeSection === section ? 'bg-yellow-400/20 text-yellow-300' : 'text-white/50'
              }`}
            >
              {section === 'broadcasts' ? <Radio size={14} /> : <MessageSquare size={14} />}
              {section === 'broadcasts' ? t('broadcasts', language) : t('tickets', language)}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-nav">
        {/* BROADCASTS */}
        {activeSection === 'broadcasts' && (
          <div className="px-4 pt-2">
            <button
              className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl mb-3 transition-all active:opacity-70"
              style={{ background: 'rgba(0,255,102,0.08)', border: '1px dashed rgba(0,255,102,0.3)' }}
              onClick={() => setShowBroadcastForm(true)}
            >
              <div className="w-10 h-10 rounded-xl bg-[#00FF66]/20 flex items-center justify-center">
                <Plus size={20} className="text-[#00FF66]" />
              </div>
              <span className="text-[#00FF66] font-semibold text-sm">{t('newBroadcast', language)}</span>
            </button>

            {broadcasts.length === 0 && (
              <div className="text-center py-8">
                <Megaphone size={32} className="text-white/20 mx-auto mb-3" />
                <p className="text-white/40 text-sm">{t('noBroadcasts', language)}</p>
              </div>
            )}

            <div className="space-y-3">
              {broadcasts.map((b) => {
                const expired = b.expiresAt < Date.now();
                const remaining = Math.max(0, Math.round((b.expiresAt - Date.now()) / 60000));
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl p-4"
                    style={{
                      background: expired ? 'rgba(255,255,255,0.03)' : 'rgba(0,255,102,0.06)',
                      border: expired ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,255,102,0.2)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        {!expired ? (
                          <div className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-white/20" />
                        )}
                        <span className={`text-xs font-bold ${!expired ? 'text-[#00FF66]' : 'text-white/30'}`}>
                          {!expired ? `Active · ${remaining}m left` : 'Expired'}
                        </span>
                      </div>
                      <button
                        className="touch-target w-7 h-7 flex items-center justify-center rounded-full bg-white/5"
                        onClick={() => deleteBroadcast(b.id)}
                      >
                        <Trash2 size={13} className="text-red-400" />
                      </button>
                    </div>
                    <p className="text-white/80 text-sm leading-relaxed">{b.message}</p>
                    <p className="text-white/30 text-[10px] mt-2">
                      {new Date(b.createdAt).toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TICKETS */}
        {activeSection === 'tickets' && (
          <div className="px-4 pt-2">
            {tickets.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare size={32} className="text-white/20 mx-auto mb-3" />
                <p className="text-white/40 text-sm">{t('noTickets', language)}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[...openTickets, ...repliedTickets, ...closedTickets].map((ticket) => (
                  <div
                    key={ticket.id}
                    className="rounded-2xl p-4 cursor-pointer active:opacity-70 transition-all"
                    style={{
                      background: ticket.status === 'open' ? 'rgba(255,107,107,0.06)' :
                                  ticket.status === 'replied' ? 'rgba(0,255,102,0.06)' :
                                  'rgba(255,255,255,0.03)',
                      border: ticket.status === 'open' ? '1px solid rgba(255,107,107,0.2)' :
                              ticket.status === 'replied' ? '1px solid rgba(0,255,102,0.2)' :
                              '1px solid rgba(255,255,255,0.07)',
                    }}
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">@{ticket.username}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            ticket.status === 'open' ? 'bg-red-500/20 text-red-400' :
                            ticket.status === 'replied' ? 'bg-[#00FF66]/20 text-[#00FF66]' :
                            'bg-white/10 text-white/40'
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </div>
                      <ChevronRight size={14} className="text-white/30" />
                    </div>
                    <p className="text-white/80 text-sm font-medium">{ticket.subject}</p>
                    <p className="text-white/40 text-xs mt-1 line-clamp-2">{ticket.message}</p>
                    <p className="text-white/25 text-[10px] mt-2">{new Date(ticket.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Broadcast Form Modal */}
      {showBroadcastForm && (
        <div className="absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm">
          <div className="glass-dark w-full rounded-t-3xl p-6" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <Megaphone size={18} className="text-[#00FF66]" /> {t('newBroadcast', language)}
            </h3>
            <textarea
              value={broadcastMsg}
              onChange={(e) => setBroadcastMsg(e.target.value)}
              placeholder={t('broadcastMessage', language)}
              rows={4}
              className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50 resize-none mb-3"
            />
            <div className="mb-5">
              <label className="text-white/50 text-xs mb-2 block">{t('duration', language)}: {broadcastDuration} min</label>
              <div className="flex gap-2">
                {[15, 30, 60, 120, 240].map((min) => (
                  <button
                    key={min}
                    onClick={() => setBroadcastDuration(min)}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${broadcastDuration === min ? 'bg-[#00FF66] text-black' : 'bg-white/10 text-white'}`}
                  >
                    {min < 60 ? `${min}m` : `${min / 60}h`}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button className="flex-1 py-3.5 rounded-xl bg-white/10 text-white font-semibold" onClick={() => setShowBroadcastForm(false)}>
                {t('cancel', language)}
              </button>
              <button
                className="flex-1 py-3.5 rounded-xl font-bold text-black flex items-center justify-center gap-2"
                style={{ background: '#00FF66' }}
                onClick={publishBroadcast}
              >
                <Send size={16} /> {t('publish', language)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="absolute inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm">
          <div className="flex items-center gap-3 px-5 pt-14 pb-4 border-b border-white/10">
            <button onClick={() => setSelectedTicket(null)} className="touch-target w-9 h-9 rounded-full glass flex items-center justify-center">
              <ChevronRight size={20} className="text-white rotate-180" />
            </button>
            <div className="flex-1">
              <h2 className="text-white font-bold text-base">{selectedTicket.subject}</h2>
              <p className="text-white/40 text-xs">@{selectedTicket.username}</p>
            </div>
            {selectedTicket.status !== 'closed' && (
              <button
                className="px-3 py-1.5 rounded-full text-xs text-white/60 bg-white/10"
                onClick={() => { closeTicket(selectedTicket.id); setSelectedTicket(null); showToast('Ticket closed', 'info'); }}
              >
                {t('close', language)}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-5 pt-4 pb-nav space-y-4">
            {/* User message */}
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs text-white">
                  {selectedTicket.username[0]?.toUpperCase()}
                </div>
                <span className="text-white/60 text-xs font-medium">@{selectedTicket.username}</span>
                <span className="text-white/25 text-xs ml-auto">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-white/80 text-sm leading-relaxed">{selectedTicket.message}</p>
            </div>

            {/* Existing reply */}
            {selectedTicket.reply && (
              <div className="rounded-2xl p-4" style={{ background: 'rgba(0,255,102,0.06)', border: '1px solid rgba(0,255,102,0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Crown size={14} className="text-yellow-400" />
                  <span className="text-[#00FF66] text-xs font-bold">Admin Reply</span>
                  {selectedTicket.repliedAt && (
                    <span className="text-white/25 text-xs ml-auto">{new Date(selectedTicket.repliedAt).toLocaleString()}</span>
                  )}
                </div>
                <p className="text-white/80 text-sm leading-relaxed">{selectedTicket.reply}</p>
              </div>
            )}

            {/* Reply Form */}
            {selectedTicket.status !== 'closed' && (
              <div>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your reply..."
                  rows={3}
                  className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50 resize-none mb-3"
                />
                <button
                  className="w-full py-3.5 rounded-xl font-bold text-black flex items-center justify-center gap-2"
                  style={{ background: '#00FF66' }}
                  onClick={handleReply}
                >
                  <Send size={16} /> {t('reply', language)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
