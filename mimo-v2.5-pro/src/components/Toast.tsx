import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AppState } from "../types";
import { t } from "../i18n";

type Props = {
  toast: AppState["toast"];
  onDismiss: () => void;
};

const iconMap = {
  success: (
    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const colorMap = {
  success: "border-[var(--success)] text-[var(--success)]",
  error: "border-[var(--danger)] text-[var(--danger)]",
  info: "border-[var(--info)] text-[var(--info)]",
};

export default function Toast({ toast, onDismiss }: Props) {
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(onDismiss, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border-l-4 bg-[var(--surface)] shadow-lg max-w-sm ${colorMap[toast.type]}`}
            role="alert"
          >
            {iconMap[toast.type]}
            <span className="text-sm text-[var(--text)]">{toast.message}</span>
            <button
              onClick={onDismiss}
              className="ml-auto p-1 rounded hover:bg-[var(--surface-soft)]"
              aria-label={t.accessibility.closeDialog}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
