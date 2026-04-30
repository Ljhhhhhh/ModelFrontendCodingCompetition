import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AppState } from "../types";
import { t } from "../i18n";

type Props = {
  dialog: AppState["confirmDialog"];
  onConfirm: () => void;
  onDismiss: () => void;
};

export default function ConfirmDialog({ dialog, onConfirm, onDismiss }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (dialog) {
      cancelRef.current?.focus();
    }
  }, [dialog]);

  useEffect(() => {
    if (!dialog) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onDismiss();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [dialog, onDismiss]);

  return (
    <AnimatePresence>
      {dialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={onDismiss}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xl max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-msg"
          >
            <h3
              id="confirm-title"
              className="text-lg font-semibold text-[var(--text)] mb-2"
            >
              {dialog.title}
            </h3>
            <p id="confirm-msg" className="text-sm text-[var(--muted)] mb-6">
              {dialog.message}
            </p>
            <div className="flex justify-end gap-3">
              <button
                ref={cancelRef}
                onClick={onDismiss}
                className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)] transition-colors"
              >
                {t.confirm.cancel}
              </button>
              <button
                onClick={onConfirm}
                className="px-4 py-2 text-sm rounded-lg bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors"
              >
                {t.confirm.confirm}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
