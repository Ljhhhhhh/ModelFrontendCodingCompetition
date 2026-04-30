import React, { useReducer, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import type { AppState, Action, WorkspacePayload } from './types';
import { appReducer, initialState } from './reducer';
import { getFilteredTasks, getSortedTasks, getDashboardStats, getChartData, getHealthSceneData } from './selectors';
import { fetchInitialWorkspace, saveWorkspace } from './mockApi';
import { loadState, saveState, clearState } from './storage';
import { initialTasks, initialLogs } from './data';
import Header from './components/Header';
import StatCards from './components/StatCards';
import HealthScene3D from './components/HealthScene3D';
import ChartsPanel from './components/ChartsPanel';
import FiltersBar from './components/FiltersBar';
import KanbanBoard from './components/KanbanBoard';
import TaskDetailsPanel from './components/TaskDetailsPanel';
import ActivityLog from './components/ActivityLog';
import ConfirmDialog from './components/ConfirmDialog';
import Toast from './components/Toast';
import EmptyState from './components/EmptyState';

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bootstrap load
  useEffect(() => {
    const bootstrap = async () => {
      dispatch({ type: 'loadStart' });
      try {
        const saved = loadState();
        if (saved && saved.tasks && saved.logs) {
          dispatch({ type: 'loadSuccess', payload: saved });
          document.documentElement.setAttribute('data-theme', saved.theme || 'light');
          return;
        }
        const workspace = await fetchInitialWorkspace();
        dispatch({ type: 'loadSuccess', payload: workspace });
        document.documentElement.setAttribute('data-theme', workspace.theme || 'light');
      } catch (e) {
        // Fallback to defaults
        const fallback: WorkspacePayload = {
          version: 1,
          tasks: initialTasks,
          logs: initialLogs,
          theme: 'light',
        };
        dispatch({ type: 'loadSuccess', payload: fallback });
        dispatch({
          type: 'showToast',
          payload: { type: 'error', message: 'Failed to load workspace data. Using defaults.' },
        });
      }
    };
    bootstrap();
  }, []);

  // Persist theme
  useEffect(() => {
    if (state.loadStatus === 'success') {
      try {
        const current = loadState();
        const payload: WorkspacePayload = {
          version: 1,
          tasks: state.tasks,
          logs: state.logs,
          theme: state.theme,
        };
        saveState(payload);
      } catch {
        // ignore
      }
    }
  }, [state.theme, state.loadStatus]);

  // Persist on save success and other mutations
  useEffect(() => {
    if (state.loadStatus === 'success' && state.saveStatus !== 'loading') {
      const payload: WorkspacePayload = {
        version: 1,
        tasks: state.tasks,
        logs: state.logs,
        theme: state.theme,
      };
      saveState(payload);
    }
  }, [state.tasks, state.logs]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInputLike = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
        return;
      }

      if (e.key === 'Escape') {
        if (state.confirmDialog) {
          dispatch({ type: 'dismissConfirmDialog' });
          return;
        }
        if (state.selectedTaskId) {
          // Check dirty
          if (state.form.isDirty) {
            dispatch({
              type: 'showConfirmDialog',
              payload: {
                type: 'discardChanges',
                title: 'Unsaved Changes',
                message: 'You have unsaved changes. Do you want to discard them?',
              },
            });
          } else {
            dispatch({ type: 'cancelDraft' });
          }
        }
        return;
      }

      if (e.key === '/' && !isInputLike) {
        e.preventDefault();
        document.getElementById('search-input')?.focus();
        return;
      }

      if (e.key === 'n' && !isInputLike && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        dispatch({ type: 'createTask' });
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.confirmDialog, state.selectedTaskId, state.form.isDirty]);

  // Confirm dialog handler
  const confirmDialogRef = useRef<{
    type: string;
    targetId?: string;
  } | null>(null);

  useEffect(() => {
    if (state.confirmDialog) {
      confirmDialogRef.current = { type: state.confirmDialog.type, targetId: state.confirmDialog.targetId };
    }
  }, [state.confirmDialog]);

  const handleConfirmDialog = useCallback(() => {
    const info = confirmDialogRef.current;
    if (!info) return;

    if (info.type === 'delete' && info.targetId) {
      dispatch({ type: 'deleteTask', payload: { id: info.targetId } });
    } else if (info.type === 'reset') {
      const payload: WorkspacePayload = {
        version: 1,
        tasks: initialTasks,
        logs: initialLogs,
        theme: state.theme,
      };
      dispatch({ type: 'importSuccess', payload });
      dispatch({
        type: 'showToast',
        payload: { type: 'info', message: 'Workspace reset to defaults' },
      });
    } else if (info.type === 'discardChanges') {
      dispatch({ type: 'cancelDraft' });
    } else if (info.type === 'import') {
      dispatch({ type: 'dismissConfirmDialog' });
      setTimeout(() => fileInputRef.current?.click(), 0);
      return;
    }

    dispatch({ type: 'dismissConfirmDialog' });
  }, [state.theme]);

  const handleConfirmCancel = useCallback(() => {
    dispatch({ type: 'dismissConfirmDialog' });
  }, []);

  // Handle save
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
      const result = await saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: 'saveSuccess', payload: result });
    } catch (e) {
      dispatch({ type: 'saveError', payload: 'Failed to save workspace' });
    }
  }, [state.tasks, state.logs, state.theme, state.saveStatus]);

  // Handle retry
  const handleRetry = useCallback(async () => {
    dispatch({ type: 'loadStart' });
    try {
      const workspace = await fetchInitialWorkspace();
      dispatch({ type: 'loadSuccess', payload: workspace });
      document.documentElement.setAttribute('data-theme', workspace.theme || 'light');
    } catch (e) {
      dispatch({ type: 'loadError', payload: 'Failed to load workspace data' });
    }
  }, []);

  // Select task with dirty check
  const handleSelectTask = useCallback(
    (id: string) => {
      if (state.form.isDirty && state.selectedTaskId && state.selectedTaskId !== id) {
        confirmDialogRef.current = { type: 'discardChanges' };
        dispatch({
          type: 'showConfirmDialog',
          payload: {
            type: 'discardChanges',
            title: 'Unsaved Changes',
            message: 'You have unsaved changes. Do you want to discard them?',
          },
        });
        return;
      }
      dispatch({ type: 'selectTask', payload: { id } });
    },
    [state.form.isDirty, state.selectedTaskId]
  );

  // Computed data
  const filteredTasks = useMemo(() => getFilteredTasks(state.tasks, state.filters), [state.tasks, state.filters]);
  const sortedTasks = useMemo(() => getSortedTasks(filteredTasks, state.sortKey), [filteredTasks, state.sortKey]);
  const stats = useMemo(() => getDashboardStats(filteredTasks), [filteredTasks]);
  const chartData = useMemo(() => getChartData(filteredTasks, state.members), [filteredTasks, state.members]);
  const healthData = useMemo(() => getHealthSceneData(filteredTasks), [filteredTasks]);

  // Loading state
  if (state.loadStatus === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent mx-auto" />
          <p className="text-sm text-[var(--muted)]">Loading Workspace</p>
          <p className="text-xs text-[var(--muted)] mt-1">Please wait while we load your project data...</p>
        </div>
      </div>
    );
  }

  if (state.loadStatus === 'error') {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-lg font-semibold text-[var(--text)] mb-2">Failed to Load</h2>
          <p className="text-sm text-[var(--muted)] mb-4">Could not load workspace data.</p>
          <button
            onClick={handleRetry}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm text-white hover:opacity-90 transition-opacity"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Header state={state} dispatch={dispatch} fileInputRef={fileInputRef} />

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 space-y-4"
      >
        <StatCards stats={stats} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <HealthScene3D data={healthData} />
          </div>
          <div className="lg:col-span-2">
            <ChartsPanel data={chartData} />
          </div>
        </div>

        <FiltersBar
          filters={state.filters}
          sortKey={state.sortKey}
          tasks={state.tasks}
          dispatch={dispatch}
        />

        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text)]">Kanban Board ({sortedTasks.length} tasks)</h2>
          <button
            onClick={() => dispatch({ type: 'createTask' })}
            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm text-white hover:opacity-90 transition-opacity"
          >
            + New Task
          </button>
        </div>

        {sortedTasks.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <KanbanBoard
                tasks={sortedTasks}
                selectedTaskId={state.selectedTaskId}
                members={state.members}
                dispatch={dispatch}
              />
            </div>
            <div className="lg:col-span-1">
              <TaskDetailsPanel state={state} dispatch={dispatch} />
            </div>
          </div>
        )}

        <ActivityLog logs={state.logs} />
      </motion.main>

      <ConfirmDialog
        open={!!state.confirmDialog}
        title={state.confirmDialog?.title || ''}
        message={state.confirmDialog?.message || ''}
        onConfirm={handleConfirmDialog}
        onCancel={handleConfirmCancel}
      />

      <Toast
        toast={state.toast}
        onDismiss={() => dispatch({ type: 'dismissToast' })}
      />
    </div>
  );
}