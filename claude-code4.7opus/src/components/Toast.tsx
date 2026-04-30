import { AnimatePresence, motion } from "framer-motion";
import type { ToastState } from "../types";

type Props = {
  toast: ToastState;
  onDismiss: () => void;
};

const COLOR: Record<NonNullable<ToastState>["type"], string> = {
  success: "border-[var(--success)] text-[var(--success)]",
  error: "border-[var(--danger)] text-[var(--danger)]",
  info: "border-[var(--accent)] text-[var(--accent)]"
};

export function Toast({ toast, onDismiss }: Props) {
  return (
    <div
      className="pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col gap-2"
      aria-live="polite"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.message + toast.type}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className={`pointer-events-auto rounded-xl border bg-[var(--surface)] px-4 py-3 shadow-lg backdrop-blur ${COLOR[toast.type]}`}
            role="status"
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-[var(--text)]">
                {toast.message}
              </span>
              <button
                type="button"
                onClick={onDismiss}
                className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
