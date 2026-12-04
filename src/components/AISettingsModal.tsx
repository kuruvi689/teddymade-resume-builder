import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Zap, ShieldCheck } from 'lucide-react';

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm" onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-info-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={e => e.stopPropagation()}
            className="bg-surface border border-line rounded-3xl p-8 w-full max-w-lg shadow-lift relative max-h-[90vh] overflow-y-auto"
          >
            <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 h-11 w-11 flex items-center justify-center rounded-xl text-muted hover:text-ink hover:bg-sunken transition-colors">
              <X size={20} aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 mb-2 pr-10">
              <span className="w-10 h-10 rounded-xl bg-mist text-mist-ink flex items-center justify-center"><Sparkles size={20} aria-hidden="true" /></span>
              <h3 id="ai-info-title" className="text-2xl font-extrabold tracking-tight">Free &amp; unlimited AI</h3>
            </div>
            <p className="text-muted mb-6">
              The AI review runs on Puter.js. No key, no payment and no limits for you.
            </p>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-paper border border-line flex items-start gap-3">
                <Zap className="text-accent mt-0.5 shrink-0" size={20} aria-hidden="true" />
                <div>
                  <p className="font-bold">How it works</p>
                  <p className="text-sm text-muted mt-1">
                    The first time you run an AI review, a small popup asks you to sign in to a free Puter account. It takes a few seconds, no card needed. After that it just works.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-paper border border-line flex items-start gap-3">
                <ShieldCheck className="text-mist-ink mt-0.5 shrink-0" size={20} aria-hidden="true" />
                <div>
                  <p className="font-bold">If nothing happens</p>
                  <p className="text-sm text-muted mt-1">
                    Your browser probably blocked the popup. Allow popups for this site (look for the icon in the address bar), then run the review again.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
