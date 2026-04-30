import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type ToastProps = {
  toast: { type: 'success' | 'error' | 'info'; message: string } | null;
  onDismiss: () => void;
};

const TOAST_STYLES: Record<string, { bg: string; border: string }> = {
  success: { bg: 'rgba(5,150,105,0.1)', border: 'var(--success)' },
  error: { bg: 'rgba(225,29,72,0.1)', border: 'var(--danger)' },
  info: { bg: 'rgba(2,132,199,0.1)', border: 'var(--accent)' },
};

export default function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(onDismiss, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  return (
    <div aria-live="polite" className="fixed bottom-4 right-4 z-50">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20, x: 20 }}
            onClick={onDismiss}
            className="cursor-pointer rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm text-sm max-w-xs"
            style={{
              backgroundColor: TOAST_STYLES[toast.type]?.bg || TOAST_STYLES.info.bg,
              borderColor: TOAST_STYLES[toast.type]?.border || TOAST_STYLES.info.border,
              color: 'var(--text)',
            }}
          >
            <span className="font-medium">
              {toast.type === 'success' ? '✓ ' : toast.type === 'error' ? '✗ ' : 'ℹ '}
            </span>
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}