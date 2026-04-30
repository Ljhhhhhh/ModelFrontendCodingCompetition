import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "../App";

export default function ConfirmDialog() {
  const { state, dispatch } = useAppContext();
  const dialog = state.confirmDialog;

  if (!dialog) return null;

  const handleConfirm = () => {
    dispatch({ type: "confirmAction" });

    if (dialog.type === "delete" && dialog.targetId) {
      dispatch({ type: "deleteTask", payload: { id: dialog.targetId } });
    } else if (dialog.type === "reset") {
      dispatch({ type: "dismissConfirmDialog" });
      const stored = localStorage.getItem("ai-project-command-center-state-v1");
      if (stored) {
        try {
          const data = JSON.parse(stored);
          dispatch({ type: "loadSuccess", payload: { ...data, theme: data.theme || "light" } });
        } catch {
          dispatch({ type: "loadSuccess", payload: { version: 1, tasks: [], logs: [], theme: "light" } });
        }
      } else {
        dispatch({ type: "loadSuccess", payload: { version: 1, tasks: [], logs: [], theme: "light" } });
      }
    } else if (dialog.type === "discardChanges") {
      dispatch({ type: "cancelDraft" });
      if (dialog.targetId) {
        dispatch({ type: "selectTask", payload: { id: dialog.targetId } });
      }
    }

    dispatch({ type: "dismissConfirmDialog" });
  };

  const handleCancel = () => {
    dispatch({ type: "dismissConfirmDialog" });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        onClick={handleCancel}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", duration: 0.3 }}
          className="card p-6 max-w-md w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-lg font-semibold text-[var(--text)] mb-2">{dialog.title}</h3>
          <p className="text-sm text-[var(--muted)] mb-6">{dialog.message}</p>

          <div className="flex gap-3 justify-end">
            <button onClick={handleCancel} className="btn btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className={`btn ${
                dialog.type === "delete" ? "btn-danger" : "btn-primary"
              }`}
            >
              Confirm
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}