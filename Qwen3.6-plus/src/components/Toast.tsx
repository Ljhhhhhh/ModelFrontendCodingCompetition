import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ToastProps {
  type: "success" | "error" | "info";
  message: string;
  onClose: () => void;
}

const typeColors = {
  success: "var(--success)",
  error: "var(--danger)",
  info: "var(--accent)",
};

export function Toast({ type, message, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="fixed bottom-6 right-6 z-50 rounded-xl border px-4 py-3 shadow-lg max-w-sm"
        style={{ backgroundColor: "var(--surface)", borderColor: typeColors[type] }}
        role="alert"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: typeColors[type] }} />
          <p className="text-sm" style={{ color: "var(--text)" }}>{message}</p>
          <button
            onClick={onClose}
            className="ml-2 text-xs flex-shrink-0"
            style={{ color: "var(--muted)" }}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
