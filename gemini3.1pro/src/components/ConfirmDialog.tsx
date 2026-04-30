import React, { useContext, useEffect } from 'react';
import { AppContext } from '../App';
import { motion, AnimatePresence } from 'framer-motion';
import { i18n } from '../i18n';
import { importWorkspaceFromJson } from '../mockApi';

export default function ConfirmDialog() {
  const { state, dispatch } = useContext(AppContext);
  const { confirmDialog } = state;

  useEffect(() => {
    if (confirmDialog) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [confirmDialog]);

  if (!confirmDialog) return null;

  const handleConfirm = async () => {
    switch (confirmDialog.type) {
      case 'delete':
        if (confirmDialog.targetId) {
          dispatch({ type: 'deleteTask', payload: { id: confirmDialog.targetId } });
          dispatch({ type: 'showToast', payload: { type: 'success', message: i18n.toast.taskDeleted } });
        }
        break;
      case 'reset':
        import('../data').then(m => {
          dispatch({ type: 'importSuccess', payload: { version: 1, tasks: m.initialTasks, logs: m.initialLogs, theme: state.theme } });
          dispatch({ type: 'showToast', payload: { type: 'success', message: i18n.toast.resetSuccess } });
        });
        break;
      case 'discardChanges':
        if (confirmDialog.targetId) {
          dispatch({ type: 'selectTask', payload: { id: confirmDialog.targetId } });
        }
        break;
      case 'import':
        if (confirmDialog.targetId) {
          dispatch({ type: 'importStart' });
          try {
            const data = JSON.parse(confirmDialog.targetId);
            const payload = await importWorkspaceFromJson(data);
            dispatch({ type: 'importSuccess', payload });
            dispatch({ type: 'showToast', payload: { type: 'success', message: i18n.toast.importSuccess } });
          } catch (e: any) {
            dispatch({ type: 'importError', payload: e.message });
            dispatch({ type: 'showToast', payload: { type: 'error', message: i18n.toast.importError } });
          }
        }
        break;
    }
    dispatch({ type: 'hideConfirmDialog' });
  };

  const handleCancel = () => {
    dispatch({ type: 'hideConfirmDialog' });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          role="dialog"
          aria-modal="true"
        >
          <h2 className="mb-2 text-lg font-bold text-[var(--text)]">{confirmDialog.title}</h2>
          <p className="mb-6 text-sm text-[var(--muted)]">{confirmDialog.message}</p>
          
          <div className="flex justify-end gap-3">
            <button onClick={handleCancel} className="btn btn-secondary px-4 py-2">
              {i18n.confirmDialog.cancel}
            </button>
            <button onClick={handleConfirm} className={`btn px-4 py-2 ${confirmDialog.type === 'delete' || confirmDialog.type === 'reset' ? 'btn-danger' : 'btn-primary'}`}>
              {i18n.confirmDialog.confirm}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
