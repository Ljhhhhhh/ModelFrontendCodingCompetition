import { motion } from "framer-motion";
import { useAppState } from "../appContext";
import { DICT } from "../i18n";
import { members } from "../data";
import { DEFAULT_WORKSPACE_PAYLOAD } from "../data";

export default function ConfirmDialog() {
  const { state, dispatch } = useAppState();
  const dialog = state.confirmDialog;
  if (!dialog) return null;

  const handleConfirm = () => {
    switch (dialog.type) {
      case "delete":
        if (dialog.targetId) {
          dispatch({ type: "deleteTask", payload: { id: dialog.targetId } });
        }
        break;
      case "reset":
        dispatch({
          type: "loadSuccess",
          payload: { ...DEFAULT_WORKSPACE_PAYLOAD, tasks: [...DEFAULT_WORKSPACE_PAYLOAD.tasks], logs: [...DEFAULT_WORKSPACE_PAYLOAD.logs], theme: state.theme },
        });
        dispatch({
          type: "showConfirmDialog",
          payload: null,
        });
        // Actually, let me handle this properly:
        break;
      case "discardChanges":
        dispatch({ type: "cancelDraft" });
        break;
      case "import":
        // Import is handled externally
        break;
    }
    dispatch({ type: "dismissConfirmDialog" });
  };

  const handleResetConfirm = () => {
    dispatch({
      type: "loadSuccess",
      payload: {
        version: 1,
        tasks: [...DEFAULT_WORKSPACE_PAYLOAD.tasks],
        logs: [...DEFAULT_WORKSPACE_PAYLOAD.logs],
        theme: state.theme,
      },
    });
    dispatch({ type: "dismissConfirmDialog" });
  };

  const handleDeleteConfirm = () => {
    if (dialog.targetId) {
      dispatch({ type: "deleteTask", payload: { id: dialog.targetId } });
    }
    dispatch({ type: "dismissConfirmDialog" });
  };

  const handleDiscardConfirm = () => {
    dispatch({ type: "cancelDraft" });
    dispatch({ type: "dismissConfirmDialog" });
  };

  const handleImportConfirm = () => {
    dispatch({ type: "dismissConfirmDialog" });
  };

  const onConfirm = () => {
    switch (dialog.type) {
      case "delete":
        handleDeleteConfirm();
        break;
      case "reset":
        handleResetConfirm();
        break;
      case "discardChanges":
        handleDiscardConfirm();
        break;
      case "import":
        handleImportConfirm();
        break;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => dispatch({ type: "dismissConfirmDialog" })}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl"
      >
        <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
          {dialog.title}
        </h3>
        <p className="text-[var(--muted)] mb-6 text-sm">{dialog.message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => dispatch({ type: "dismissConfirmDialog" })}
            className="px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-soft)] transition-colors text-sm font-medium"
          >
            {DICT.confirm.cancel}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-[var(--danger)] text-white hover:opacity-90 transition-opacity text-sm font-medium"
          >
            {DICT.confirm.confirm}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
