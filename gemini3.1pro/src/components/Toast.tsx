import React, { useContext, useEffect } from 'react';
import { AppContext } from '../App';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { state, dispatch } = useContext(AppContext);
  const { toast } = state;

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        dispatch({ type: 'hideToast' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast, dispatch]);

  const icons = {
    success: <CheckCircle2 className="text-[var(--success)]" size={20} />,
    error: <AlertCircle className="text-[var(--danger)]" size={20} />,
    info: <Info className="text-[var(--accent)]" size={20} />,
  };

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 20, x: '-50%' }}
          className="fixed bottom-6 left-1/2 z-50 flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-xl"
          role="status"
          aria-live="polite"
        >
          {icons[toast.type]}
          <span className="text-sm font-medium text-[var(--text)]">{toast.message}</span>
          <button 
            onClick={() => dispatch({ type: 'hideToast' })}
            className="ml-2 rounded-full p-1 text-[var(--muted)] hover:bg-[var(--surface-soft)] transition-colors"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
