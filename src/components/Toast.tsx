import React from 'react';
import { useStore } from '../store/useStore';
import { CheckCircle, Info, AlertCircle } from 'lucide-react';

export const Toast: React.FC = () => {
  const toast = useStore((s) => s.toast);

  if (!toast) return null;

  const icons = {
    success: <CheckCircle size={18} className="text-[#00FF66]" />,
    info: <Info size={18} className="text-blue-400" />,
    error: <AlertCircle size={18} className="text-red-400" />,
  };

  return (
    <div className="fixed top-4 left-4 right-4 z-[9999] flex justify-center pointer-events-none">
      <div
        className="animate-toast glass-dark rounded-2xl px-5 py-3.5 flex items-center gap-3 shadow-2xl max-w-sm w-full pointer-events-auto"
        style={{ border: '1px solid rgba(0,255,102,0.25)' }}
      >
        {icons[toast.type]}
        <span className="text-white text-sm font-medium flex-1">{toast.message}</span>
      </div>
    </div>
  );
};
