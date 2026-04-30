import { motion, AnimatePresence } from "framer-motion";
import { useAppState } from "../appContext";
import { DICT } from "../i18n";

export default function Toast() {
  const { state, dispatch } = useAppState();
  if (!state.toast) return null;

  const colors: Record<string, string> = {
    success: "bg-[var(--success)]",
    error: "bg-[var(--danger)]",
    info: "bg-[var(--accent)]",
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, x: "-50%" }}
        animate={{ opacity: 1, y: 0, x: "-50%" }}
        exit={{ opacity: 0, y: -20, x: "-50%" }}
        transition={{ duration: 0.2 }}
        className={`fixed top-4 left-1/2 z-50 px-6 py-3 rounded-xl shadow-2xl text-white text-sm font-medium ${colors[state.toast.type] || colors.info}`}
        role="alert"
        aria-live="polite"
        onClick={() => dispatch({ type: "dismissToast" })}
      >
        {state.toast.message}
      </motion.div>
    </AnimatePresence>
  );
}
