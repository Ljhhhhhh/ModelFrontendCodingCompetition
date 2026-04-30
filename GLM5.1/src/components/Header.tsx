import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AppState, Action, ThemeMode, WorkspacePayload } from '../types';
import t from '../i18n';
import { saveState } from '../storage';
import * as mockApi from '../mockApi';

type HeaderProps = {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  fileInputRef: React.RefObject<HTMLInputElement>;
};

export default function Header({ state, dispatch, fileInputRef }: HeaderProps) {
  const isSaving = state.saveStatus === 'loading';
  const isLoading = state.loadStatus === 'loading';

  const handleThemeToggle = useCallback(() => {
    const newTheme: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
    dispatch({ type: 'setTheme', payload: newTheme });
    document.documentElement.setAttribute('data-theme', newTheme);
  }, [state.theme, dispatch]);

  const handleSave = useCallback(async () => {
    if (state.saveStatus === 'loading') return;
    dispatch({ type: 'saveStart' });
    try {
      const payload: WorkspacePayload = {
        version: 1,
        tasks: state.tasks,
        logs: state.logs,
        theme: state.theme,
      };
      const result = await mockApi.saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: 'saveSuccess', payload: result });
    } catch (e) {
      dispatch({ type: 'saveError', payload: 'Failed to save workspace' });
    }
  }, [state.tasks, state.logs, state.theme, state.saveStatus, dispatch]);

  const handleExport = useCallback(() => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-project-command-center-export.json';
    a.click();
    URL.revokeObjectURL(url);
    dispatch({ type: 'showToast', payload: { type: 'success', message: 'Workspace exported' } });
  }, [state.tasks, state.logs, state.theme, dispatch]);

  const handleImportClick = useCallback(() => {
    if (state.form.isDirty) {
      dispatch({
        type: 'showConfirmDialog',
        payload: {
          type: 'import',
          title: t.confirmDialog.importTitle,
          message: t.confirmDialog.importMessage,
        },
      });
      return;
    }
    fileInputRef.current?.click();
  }, [state.form.isDirty, dispatch, fileInputRef]);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 1024 * 1024) {
        dispatch({ type: 'showToast', payload: { type: 'error', message: 'File size exceeds 1MB limit' } });
        return;
      }
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        dispatch({ type: 'importStart' });
        const workspace = await mockApi.importWorkspaceFromJson(parsed);
        dispatch({ type: 'importSuccess', payload: workspace });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to import workspace';
        dispatch({ type: 'importError', payload: msg });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [dispatch, fileInputRef]
  );

  const handleReset = useCallback(() => {
    dispatch({
      type: 'showConfirmDialog',
      payload: {
        type: 'reset',
        title: t.confirmDialog.resetTitle,
        message: t.confirmDialog.resetMessage,
      },
    });
  }, [dispatch]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-md px-4 py-3 md:px-6">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-lg font-bold text-[var(--text)] leading-tight">
              {t.header.title}
            </h1>
            <p className="text-xs text-[var(--muted)]">{t.header.project}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleThemeToggle}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-sm text-[var(--text)] hover:opacity-80 transition-opacity"
            aria-label={t.header.theme}
          >
            {state.theme === 'light' ? '\uD83C\uDF19' : '\u2600\uFE0F'} {state.theme === 'light' ? 'Dark' : 'Light'}
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || isLoading}
            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isSaving ? t.header.saving : t.header.save}
          </button>
          <button
            onClick={handleExport}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-sm text-[var(--text)] hover:opacity-80 transition-opacity"
          >
            {t.header.exportJson}
          </button>
          <button
            onClick={handleImportClick}
            disabled={state.importStatus === 'loading'}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-sm text-[var(--text)] hover:opacity-80 disabled:opacity-50 transition-opacity"
          >
            {state.importStatus === 'loading' ? t.header.loading : t.header.importJson}
          </button>
          <button
            onClick={handleReset}
            className="rounded-lg border border-[var(--danger)] px-3 py-1.5 text-sm text-[var(--danger)] hover:bg-[var(--danger)] hover:text-white transition-colors"
          >
            {t.header.reset}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>
      <AnimatePresence>
        {state.saveStatus === 'loading' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-2 text-xs text-[var(--accent)]"
          >
            {t.header.saving}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}