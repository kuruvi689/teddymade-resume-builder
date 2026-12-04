import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

const TONE: Record<NonNullable<ConfirmModalProps['type']>, { icon: string; button: string }> = {
  danger: { icon: 'bg-danger-soft text-danger', button: 'bg-danger text-white hover:opacity-90' },
  warning: { icon: 'bg-tan/40 text-accent', button: 'bg-ink text-paper hover:bg-accent' },
  info: { icon: 'bg-mist text-mist-ink', button: 'bg-ink text-paper hover:bg-accent' },
};

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'info',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const tone = TONE[type];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm" onClick={onClose}>
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={e => e.stopPropagation()}
            className="bg-surface border border-line rounded-3xl p-8 w-full max-w-md shadow-lift relative"
          >
            <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 h-11 w-11 flex items-center justify-center rounded-xl text-muted hover:text-ink hover:bg-sunken transition-colors">
              <X size={20} aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center text-center gap-5">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tone.icon}`}>
                <AlertCircle size={28} aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 id="confirm-title" className="text-2xl font-extrabold tracking-tight">{title}</h3>
                <p id="confirm-message" className="text-muted">{message}</p>
              </div>
              <div className="flex gap-3 w-full pt-2">
                <button onClick={onClose} className="flex-1 h-12 rounded-xl border border-line bg-surface font-bold hover:bg-sunken transition-colors">
                  {cancelText}
                </button>
                <button onClick={() => { onConfirm(); onClose(); }} className={`flex-1 h-12 rounded-xl font-bold transition-colors ${tone.button}`}>
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
