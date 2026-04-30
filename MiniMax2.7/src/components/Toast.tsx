import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "../App";

export default function Toast() {
  const { state, dispatch } = useAppContext();
  const toast = state.toast;

  if (!toast) return null;

  const handleDismiss = () => {
    dispatch({ type: "dismissToast" });
  };

  const bgColors = {
    success: "bg-[var(--success)]",
    error: "bg-[var(--danger)]",
    info: "bg-[var(--accent)]"
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="fixed bottom-6 right-6 z-50"
        aria-live="polite"
      >
        <div
          className={`${bgColors[toast.type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[280px]`}
        >
          <span className="text-lg">
            {toast.type === "success" ? "✓" : toast.type === "error" ? "✕" : "ℹ"}
          </span>
          <p className="flex-1 text-sm font-medium">{toast.message}</p>
          <button
            onClick={handleDismiss}
            className="text-white/80 hover:text-white transition-colors"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}