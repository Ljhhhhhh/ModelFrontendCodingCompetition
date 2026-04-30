import React, { useReducer, useEffect, useCallback, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import type { ThemeMode, Filters, SortKey, TaskFormField } from "./types";
import { appReducer, initialState } from "./reducer";
import {
  getFilteredTasks,
  getSortedTasks,
  getDashboardStats,
  getHealthSceneData,
  buildWorkspacePayload,
} from "./selectors";
import { saveState, loadState, clearState } from "./storage";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson } from "./mockApi";
import { normalizeTaskDraft, validateTaskDraft } from "./validation";
import { t } from "./i18n";

import Header from "./components/Header";
import StatCards from "./components/StatCards";
import ChartsPanel from "./components/ChartsPanel";
import HealthScene3D from "./components/HealthScene3D";
import FiltersBar from "./components/FiltersBar";
import KanbanBoard from "./components/KanbanBoard";
import TaskDetailsPanel from "./components/TaskDetailsPanel";
import ActivityLog from "./components/ActivityLog";
import Toast from "./components/Toast";
import ConfirmDialog from "./components/ConfirmDialog";

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const pendingConfirmRef = useRef<(() => void) | null>(null);

  // Bootstrap loading
  useEffect(() => {
    async function bootstrap() {
      dispatch({ type: "loadStart" });
      try {
        const stored = loadState();
        if (stored) {
          dispatch({ type: "loadSuccess", payload: stored });
          return;
        }
        const data = await fetchInitialWorkspace();
        dispatch({ type: "loadSuccess", payload: data });
      } catch (err) {
        const msg = err instanceof Error ? err.message : t.toast.loadError;
        dispatch({ type: "loadError", payload: msg });
        // Fallback to default data
        const { initialTasks, initialLogs } = await import("./data");
        dispatch({
          type: "loadSuccess",
          payload: { version: 1, tasks: initialTasks, logs: initialLogs, theme: "light" },
        });
      }
    }
    bootstrap();
  }, []);

  // Theme management
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
    try {
      localStorage.setItem("ai-project-command-center-theme", state.theme);
    } catch {
      // ignore
    }
  }, [state.theme]);

  // Load saved theme on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ai-project-command-center-theme");
      if (saved === "dark" || saved === "light") {
        dispatch({ type: "setTheme", payload: saved });
      }
    } catch {
      // ignore
    }
  }, []);

  // Derived data
  const filteredTasks = useMemo(
    () => getFilteredTasks(state.tasks, state.filters),
    [state.tasks, state.filters]
  );

  const sortedTasks = useMemo(
    () => getSortedTasks(filteredTasks, state.sortKey),
    [filteredTasks, state.sortKey]
  );

  const stats = useMemo(
    () => getDashboardStats(filteredTasks),
    [filteredTasks]
  );

  const healthData = useMemo(
    () => getHealthSceneData(filteredTasks),
    [filteredTasks]
  );

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const task of state.tasks) {
      for (const tag of task.tags) {
        tags.add(tag);
      }
    }
    return Array.from(tags).sort();
  }, [state.tasks]);

  // Handlers
  const handleToggleTheme = useCallback(() => {
    const newTheme: ThemeMode = state.theme === "light" ? "dark" : "light";
    dispatch({ type: "setTheme", payload: newTheme });
  }, [state.theme]);

  const handleSave = useCallback(async () => {
    dispatch({ type: "saveStart" });
    try {
      const payload = buildWorkspacePayload(state);
      const result = await saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: "saveSuccess", payload: { savedAt: result.savedAt } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.toast.saveError;
      dispatch({ type: "saveError", payload: msg });
    }
  }, [state]);

  const handleExport = useCallback(() => {
    const payload = buildWorkspacePayload(state);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-project-command-center-export.json";
    a.click();
    URL.revokeObjectURL(url);
    dispatch({ type: "showToast", payload: { type: "success", message: t.toast.exportDone } });
  }, [state]);

  const handleImport = useCallback(
    async (file: File) => {
      if (file.size > 1024 * 1024) {
        dispatch({ type: "importError", payload: t.toast.importSizeError });
        return;
      }
      dispatch({ type: "importStart" });
      try {
        const text = await file.text();
        let parsed: unknown;
        try {
          parsed = JSON.parse(text);
        } catch {
          dispatch({ type: "importError", payload: t.toast.importParseError });
          return;
        }
        const data = await importWorkspaceFromJson(parsed);
        dispatch({ type: "importSuccess", payload: data });
      } catch (err) {
        const msg = err instanceof Error ? err.message : t.toast.importError;
        dispatch({ type: "importError", payload: msg });
      }
    },
    []
  );

  const handleFilterChange = useCallback((partial: Partial<Filters>) => {
    dispatch({ type: "setFilters", payload: partial });
  }, []);

  const handleSortChange = useCallback((key: SortKey) => {
    dispatch({ type: "setSortKey", payload: key });
  }, []);

  const handleSelectTask = useCallback((id: string) => {
    if (state.form.isDirty && state.form.originalTaskId && state.form.originalTaskId !== id) {
      pendingConfirmRef.current = () => {
        dispatch({ type: "selectTask", payload: { id } });
      };
      dispatch({
        type: "showConfirm",
        payload: {
          type: "discardChanges",
          title: t.confirm.discardTitle,
          message: t.confirm.discardMsg,
        },
      });
      return;
    }
    dispatch({ type: "selectTask", payload: { id } });
  }, [state.form.isDirty, state.form.originalTaskId]);

  const handleSaveDraft = useCallback(() => {
    if (!state.form.draftTask) return;
    const errors = validateTaskDraft(state.form.draftTask, state.members);
    if (Object.values(errors).some((e) => !!e)) {
      dispatch({ type: "validateDraft" });
      dispatch({ type: "submitDraftError", payload: t.toast.validationError });
      return;
    }
    dispatch({ type: "submitDraftStart" });
    const normalized = normalizeTaskDraft(state.form.draftTask);
    const updated = { ...normalized, updatedAt: new Date().toISOString() };
    dispatch({ type: "submitDraftSuccess", payload: updated });
  }, [state.form.draftTask, state.members]);

  const handleCancelDraft = useCallback(() => {
    dispatch({ type: "cancelDraft" });
  }, []);

  const handleResetDraft = useCallback(() => {
    dispatch({ type: "resetDraft" });
  }, []);

  const handleEditField = useCallback((field: TaskFormField, value: unknown) => {
    dispatch({ type: "editDraftField", payload: { field, value } });
  }, []);

  const handleTouchField = useCallback((field: TaskFormField) => {
    dispatch({ type: "touchDraftField", payload: { field } });
  }, []);

  const handleDeleteTask = useCallback(() => {
    if (!state.selectedTaskId) return;
    const targetId = state.selectedTaskId;
    pendingConfirmRef.current = () => {
      dispatch({ type: "deleteTask", payload: { id: targetId } });
    };
    dispatch({
      type: "showConfirm",
      payload: {
        type: "delete",
        title: t.confirm.deleteTitle,
        message: t.confirm.deleteMsg,
        targetId,
      },
    });
  }, [state.selectedTaskId]);

  const handleReset = useCallback(() => {
    pendingConfirmRef.current = async () => {
      clearState();
      dispatch({ type: "loadStart" });
      try {
        const { initialTasks, initialLogs } = await import("./data");
        dispatch({
          type: "loadSuccess",
          payload: { version: 1, tasks: initialTasks, logs: initialLogs, theme: state.theme },
        });
      } catch {
        dispatch({ type: "loadError", payload: "Failed to reset" });
      }
    };
    dispatch({
      type: "showConfirm",
      payload: {
        type: "reset",
        title: t.confirm.resetTitle,
        message: t.confirm.resetMsg,
      },
    });
  }, [state.theme]);

  const handleNewTask = useCallback(() => {
    if (state.form.isDirty) {
      pendingConfirmRef.current = () => {
        dispatch({ type: "createTask" });
      };
      dispatch({
        type: "showConfirm",
        payload: {
          type: "discardChanges",
          title: t.confirm.discardTitle,
          message: t.confirm.discardMsg,
        },
      });
      return;
    }
    dispatch({ type: "createTask" });
  }, [state.form.isDirty]);

  const handleConfirmDialog = useCallback(() => {
    const action = pendingConfirmRef.current;
    pendingConfirmRef.current = null;
    dispatch({ type: "confirmAction" });
    if (action) action();
  }, []);

  const handleDismissDialog = useCallback(() => {
    dispatch({ type: "dismissConfirm" });
    pendingConfirmRef.current = null;
  }, []);

  const handleDismissToast = useCallback(() => {
    dispatch({ type: "dismissToast" });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT";

      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
        return;
      }

      if (e.key === "Escape") {
        if (state.confirmDialog) {
          handleDismissDialog();
        }
        return;
      }

      if (isInput) return;

      if (e.key === "/") {
        e.preventDefault();
        const searchInput = document.querySelector<HTMLInputElement>(
          '[aria-label="Search tasks"]'
        );
        searchInput?.focus();
        return;
      }

      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        handleNewTask();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleSave, handleDismissDialog, handleNewTask, state.confirmDialog]);

  // Loading state
  if (state.loadStatus === "loading" && state.tasks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-center">
          <svg
            className="w-12 h-12 animate-spin mx-auto mb-4 text-[var(--accent)]"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <p className="text-[var(--text)] font-medium">{t.loading.workspace}</p>
        </div>
      </div>
    );
  }

  // Error state
  if (state.loadStatus === "error" && state.tasks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-center">
          <svg
            className="w-12 h-12 mx-auto mb-4 text-[var(--danger)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <p className="text-[var(--text)] font-medium mb-2">{t.loading.error}</p>
          <p className="text-[var(--muted)] text-sm mb-4">{state.errorMessage}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-sm rounded-lg bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors"
          >
            {t.loading.retry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Header
        theme={state.theme}
        saveStatus={state.saveStatus}
        onToggleTheme={handleToggleTheme}
        onSave={handleSave}
        onExport={handleExport}
        onImport={handleImport}
        onReset={handleReset}
        onNewTask={handleNewTask}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        <StatCards stats={stats} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-4"
        >
          <div className="lg:col-span-1">
            <HealthScene3D data={healthData} theme={state.theme} />
          </div>
          <div className="lg:col-span-2">
            <ChartsPanel
              tasks={filteredTasks}
              members={state.members}
              theme={state.theme}
            />
          </div>
        </motion.div>

        <FiltersBar
          filters={state.filters}
          sortKey={state.sortKey}
          members={state.members}
          allTags={allTags}
          onFilterChange={handleFilterChange}
          onSortChange={handleSortChange}
          onClear={() => dispatch({ type: "clearFilters" })}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 xl:grid-cols-4 gap-4"
        >
          <div className="xl:col-span-3 overflow-hidden">
            <KanbanBoard
              tasks={sortedTasks}
              members={state.members}
              selectedTaskId={state.selectedTaskId}
              onSelect={handleSelectTask}
            />
          </div>
          <div className="xl:col-span-1">
            <TaskDetailsPanel
              form={state.form}
              members={state.members}
              onSave={handleSaveDraft}
              onCancel={handleCancelDraft}
              onReset={handleResetDraft}
              onDelete={handleDeleteTask}
              onEditField={handleEditField}
              onTouchField={handleTouchField}
            />
          </div>
        </motion.div>

        <ActivityLog logs={state.logs} />
      </main>

      <Toast toast={state.toast} onDismiss={handleDismissToast} />

      <ConfirmDialog
        dialog={state.confirmDialog}
        onConfirm={handleConfirmDialog}
        onDismiss={handleDismissDialog}
      />
    </div>
  );
}
