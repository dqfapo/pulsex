import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { X, Music, Eye, EyeOff } from 'lucide-react';
import { t } from '../utils/i18n';

export const AuthModal: React.FC = () => {
  const { showAuthModal, setShowAuthModal, authTab, setAuthTab, signIn, signUp, language } = useStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!showAuthModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    await new Promise(r => setTimeout(r, 600));

    if (authTab === 'signin') {
      const ok = signIn(username.trim(), password);
      if (!ok) setError('Invalid username or password');
    } else {
      if (!username.trim() || !password.trim()) {
        setError('Username and password are required');
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        setLoading(false);
        return;
      }
      const ok = signUp(username.trim(), password, email.trim() || undefined);
      if (!ok) setError('Username already taken');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/80 backdrop-blur-sm">
      <div
        className="glass-dark rounded-t-3xl w-full max-w-md"
        style={{ border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-white/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-2 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00FF66] flex items-center justify-center">
              <Music size={18} className="text-black" />
            </div>
            <h2 className="text-white font-bold text-xl">PulseX</h2>
          </div>
          <button
            onClick={() => setShowAuthModal(false)}
            className="touch-target w-9 h-9 rounded-full bg-white/10 flex items-center justify-center"
          >
            <X size={18} className="text-white/70" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex mx-6 mb-5 bg-white/5 rounded-2xl p-1">
          {(['signin', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setAuthTab(tab); setError(''); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                authTab === tab
                  ? 'bg-[#00FF66] text-black'
                  : 'text-white/60'
              }`}
            >
              {tab === 'signin' ? t('signIn', language) : t('createAccount', language)}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
          <div>
            <label className="text-white/60 text-xs mb-1.5 block">{t('username', language)}</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              autoComplete="username"
              className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50 transition-colors"
            />
          </div>

          {authTab === 'signup' && (
            <div>
              <label className="text-white/60 text-xs mb-1.5 block">{t('email', language)}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50 transition-colors"
              />
            </div>
          )}

          <div>
            <label className="text-white/60 text-xs mb-1.5 block">{t('password', language)}</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={authTab === 'signin' ? 'current-password' : 'new-password'}
                className="w-full bg-white/8 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#00FF66]/50 transition-colors pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 touch-target w-8 h-8 flex items-center justify-center"
              >
                {showPass ? <EyeOff size={16} className="text-white/40" /> : <Eye size={16} className="text-white/40" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-400/10 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl font-bold text-black text-base transition-all active:scale-95 disabled:opacity-60 mt-2"
            style={{ background: loading ? 'rgba(0,255,102,0.5)' : '#00FF66', boxShadow: '0 0 20px rgba(0,255,102,0.4)' }}
          >
            {loading ? '...' : authTab === 'signin' ? t('signInBtn', language) : t('createAccountBtn', language)}
          </button>

          <p className="text-center text-white/40 text-xs pt-2 footer-sweep py-2">
            {t('footer', language)}
          </p>
        </form>
      </div>
    </div>
  );
};
