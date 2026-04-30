import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppState } from "../types";

export default function Toast({
  toast,
  onClose,
}: {
  toast: AppState["toast"];
  onClose: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  const colors = {
    success: "bg-[var(--success)]",
    error: "bg-[var(--danger)]",
    info: "bg-[var(--accent)]",
  };

  return (
    <div className="fixed bottom-6 right-6 z-50" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`rounded-xl px-4 py-3 text-white shadow-lg text-sm font-medium ${colors[toast.type]}`}
          >
            <div className="flex items-center gap-3">
              <span>{toast.message}</span>
              <button
                onClick={onClose}
                className="ml-2 opacity-80 hover:opacity-100"
                aria-label="Close toast"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
