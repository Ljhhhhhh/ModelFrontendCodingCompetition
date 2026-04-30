import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCommandCenter } from "../appContext";

export function Toast() {
  const { state, dispatch } = useCommandCenter();
  const reduceMotion = useReducedMotion();
  const toast = state.toast;

  const tone =
    toast?.type === "error"
      ? "border-[var(--danger)] bg-[var(--danger-soft)]"
      : toast?.type === "success"
        ? "border-[var(--success)] bg-[var(--success-soft)]"
        : "border-[var(--accent)] bg-[var(--accent-soft)]";

  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 top-4 z-50 w-[min(24rem,calc(100vw-2rem))]">
      <AnimatePresence>
        {toast ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            className={`pointer-events-auto rounded-lg border p-4 text-sm text-[var(--text)] shadow-[var(--shadow)] backdrop-blur ${tone}`}
          >
            <div className="flex items-start justify-between gap-4">
              <p>{toast.message}</p>
              <button
                type="button"
                aria-label="Dismiss toast"
                onClick={() => dispatch({ type: "dismissToast" })}
                className="rounded-md px-2 text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]"
              >
                x
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
