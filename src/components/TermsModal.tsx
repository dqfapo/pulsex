import React from 'react';
import { useStore } from '../store/useStore';
import { ShieldCheck } from 'lucide-react';
import { t } from '../utils/i18n';

export const TermsModal: React.FC = () => {
  const { showTermsModal, acceptTerms, language } = useStore();

  if (!showTermsModal) return null;

  const content = t('termsContent', language);
  const lines = content.split('\n');

  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/80 backdrop-blur-sm">
      <div
        className="glass-dark rounded-t-3xl w-full max-w-lg pb-safe flex flex-col"
        style={{ maxHeight: '90vh', border: '1px solid rgba(0,255,102,0.2)' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-white/10">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(0,255,102,0.15)', border: '1px solid rgba(0,255,102,0.3)' }}
          >
            <ShieldCheck size={20} className="text-[#00FF66]" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">{t('termsTitle', language)}</h2>
            <p className="text-white/50 text-xs">PulseX Legal Agreement</p>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {lines.map((line, i) => {
            if (line.startsWith('**') && line.endsWith('**')) {
              return (
                <p key={i} className="text-[#00FF66] font-semibold text-sm mt-4 first:mt-0">
                  {line.replace(/\*\*/g, '')}
                </p>
              );
            }
            if (line.trim() === '') return <div key={i} className="h-1" />;
            return (
              <p key={i} className="text-white/70 text-sm leading-relaxed">
                {line}
              </p>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-white/10 space-y-3">
          <button
            onClick={acceptTerms}
            className="w-full py-4 rounded-2xl font-bold text-black text-base transition-all active:scale-95 neon-glow"
            style={{ background: '#00FF66' }}
          >
            {t('iAgree', language)}
          </button>
          <p className="text-center text-white/30 text-xs footer-sweep py-1">
            {t('footer', language)}
          </p>
        </div>
      </div>
    </div>
  );
};
