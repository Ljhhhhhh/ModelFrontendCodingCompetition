import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { copy } from "../i18n";
import { useCommandCenter } from "../appContext";

export function ConfirmDialog() {
  const { state, actions } = useCommandCenter();
  const reduceMotion = useReducedMotion();
  const dialog = state.confirmDialog;

  return (
    <AnimatePresence>
      {dialog ? (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              actions.closeDialog();
            }
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 }}
            className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface-strong)] p-5 text-[var(--text)] shadow-[var(--shadow)]"
          >
            <h2 id="confirm-title" className="text-lg font-semibold">
              {dialog.title}
            </h2>
            <p id="confirm-message" className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {dialog.message}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={actions.closeDialog}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)]"
              >
                {copy.dialog.cancel}
              </button>
              <button
                type="button"
                onClick={actions.confirmDialog}
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                {copy.dialog.confirm}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
