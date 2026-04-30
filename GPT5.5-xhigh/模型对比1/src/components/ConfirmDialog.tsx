import { AnimatePresence, motion } from "framer-motion";
import type { ConfirmState } from "../types";

interface ConfirmDialogProps {
  confirm: ConfirmState | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ confirm, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {confirm ? (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.18 }}
          >
            <h2 id="confirm-title">{confirm.title}</h2>
            <p>{confirm.message}</p>
            <div className="dialog-actions">
              <button className="icon-button ghost" type="button" onClick={onCancel}>
                Cancel
              </button>
              <button className={`icon-button ${confirm.kind === "delete" || confirm.kind === "reset" ? "danger" : ""}`} type="button" onClick={onConfirm}>
                {confirm.confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
