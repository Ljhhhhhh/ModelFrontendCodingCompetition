import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ToastMessage } from "../types";

interface ToastHostProps {
  toasts: ToastMessage[];
  onDismiss: (toastId: string) => void;
}

export function ToastHost({ toasts, onDismiss }: ToastHostProps) {
  return (
    <div className="toast-host" aria-live="polite" aria-atomic="false">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = toast.tone === "success" ? CheckCircle2 : toast.tone === "error" ? AlertCircle : Info;
          return (
            <motion.button
              type="button"
              className={`toast toast-${toast.tone}`}
              key={toast.id}
              onClick={() => onDismiss(toast.id)}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 18, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <Icon size={17} />
              <span>
                <strong>{toast.title}</strong>
                {toast.message ? <small>{toast.message}</small> : null}
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
