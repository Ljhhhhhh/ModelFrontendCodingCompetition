import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CommandCenterContext } from "./appContext";
import { ActivityLog } from "./components/ActivityLog";
import { ChartsPanel } from "./components/ChartsPanel";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { FiltersBar } from "./components/FiltersBar";
import { Header } from "./components/Header";
import { HealthScene3D } from "./components/HealthScene3D";
import { KanbanBoard } from "./components/KanbanBoard";
import { StatCards } from "./components/StatCards";
import { TaskDetailsPanel } from "./components/TaskDetailsPanel";
import { Toast } from "./components/Toast";
import { copy } from "./i18n";
import { createDefaultWorkspace } from "./data";
import { fetchInitialWorkspace, importWorkspaceFromJson, saveWorkspace as apiSaveWorkspace } from "./mockApi";
import { createInitialState, reducer, resetWorkspace, workspaceFromState } from "./reducer";
import { clearState, loadState, saveState } from "./storage";
import {
  getAllTags,
  getChartData,
  getDashboardStats,
  getFilteredTasks,
  getHealthSceneData,
  getSortedTasks
} from "./selectors";
import type { ActivityLog as ActivityLogEntry, TaskFormField, WorkspacePayload } from "./types";
import { normalizeTaskDraft, validateTaskDraft } from "./validation";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function nextLogId(logs: ActivityLogEntry[]): string {
  const maxId = logs.reduce((max, log) => {
    const match = /^l(\d+)$/.exec(log.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `l${maxId + 1}`;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const didBootstrap = useRef(false);
  const reduceMotion = useReducedMotion();

  const filteredTasks = useMemo(() => getFilteredTasks(state.tasks, state.filters), [state.filters, state.tasks]);
  const sortedTasks = useMemo(() => getSortedTasks(filteredTasks, state.sortKey), [filteredTasks, state.sortKey]);
  const stats = useMemo(() => getDashboardStats(filteredTasks), [filteredTasks]);
  const chartData = useMemo(() => getChartData(filteredTasks), [filteredTasks]);
  const healthData = useMemo(() => getHealthSceneData(filteredTasks), [filteredTasks]);
  const allTags = useMemo(() => getAllTags(state.tasks), [state.tasks]);

  const bootstrap = useCallback(async () => {
    dispatch({ type: "loadStart" });
    setBootstrapError(null);

    const stored = loadState();
    if (stored) {
      dispatch({ type: "loadSuccess", payload: stored });
      return;
    }

    try {
      const workspace = await fetchInitialWorkspace();
      dispatch({ type: "loadSuccess", payload: workspace });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Workspace load failed.";
      const fallback = createDefaultWorkspace("light");
      dispatch({ type: "loadSuccess", payload: fallback });
      dispatch({ type: "showToast", payload: { type: "error", message: copy.toast.loadFallback } });
      setBootstrapError(`${message} Default workspace is active.`);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    if (!didBootstrap.current) {
      didBootstrap.current = true;
      void bootstrap();
    }
  }, [bootstrap]);

  useEffect(() => {
    if (!state.toast) {
      return;
    }
    const timer = window.setTimeout(() => dispatch({ type: "dismissToast" }), 3600);
    return () => window.clearTimeout(timer);
  }, [state.toast]);

  const persistTheme = useCallback(
    (theme: WorkspacePayload["theme"]) => {
      saveState({ ...workspaceFromState(state), theme });
    },
    [state]
  );

  const saveWorkspace = useCallback(async () => {
    dispatch({ type: "saveStart" });
    try {
      const payload = workspaceFromState(state);
      const result = await apiSaveWorkspace(payload);
      const saveLog: ActivityLogEntry = {
        id: nextLogId(state.logs),
        type: "save",
        message: copy.toast.saveSuccess,
        taskTitle: "Orion AI Launch",
        timestamp: result.savedAt
      };
      saveState({ ...payload, logs: [saveLog, ...payload.logs] });
      dispatch({ type: "saveSuccess", payload: { savedAt: result.savedAt } });
    } catch (error) {
      const message = error instanceof Error ? error.message : copy.toast.saveError;
      dispatch({ type: "saveError", payload: message });
    }
  }, [state]);

  const exportJson = useCallback(() => {
    const payload = workspaceFromState(state);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ai-project-command-center-workspace.json";
    anchor.click();
    URL.revokeObjectURL(url);
    dispatch({ type: "showToast", payload: { type: "success", message: copy.toast.exportSuccess } });
  }, [state]);

  const importFile = useCallback(async (file: File) => {
    if (file.size > 1024 * 1024) {
      dispatch({ type: "importError", payload: copy.states.fileTooLarge });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text()) as unknown;
    } catch {
      dispatch({ type: "importError", payload: copy.states.invalidJson });
      return;
    }

    dispatch({ type: "importStart" });
    try {
      const workspace = await importWorkspaceFromJson(parsed);
      dispatch({ type: "importSuccess", payload: workspace });
    } catch (error) {
      const message = error instanceof Error ? error.message : copy.toast.importError;
      dispatch({ type: "importError", payload: message });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme = state.theme === "light" ? "dark" : "light";
    dispatch({ type: "setTheme", payload: nextTheme });
    persistTheme(nextTheme);
  }, [persistTheme, state.theme]);

  const requestCreateTask = useCallback(() => {
    if (state.form.isDirty) {
      dispatch({ type: "setPendingTask", payload: "__new__" });
      dispatch({
        type: "openConfirm",
        payload: {
          type: "discardChanges",
          title: copy.dialog.discardTitle,
          message: copy.dialog.discardMessage
        }
      });
      return;
    }
    dispatch({ type: "createTask" });
  }, [state.form.isDirty]);

  const requestSelectTask = useCallback(
    (id: string) => {
      if (state.selectedTaskId === id) {
        return;
      }
      if (state.form.isDirty) {
        dispatch({ type: "setPendingTask", payload: id });
        dispatch({
          type: "openConfirm",
          payload: {
            type: "discardChanges",
            title: copy.dialog.discardTitle,
            message: copy.dialog.discardMessage,
            targetId: id
          }
        });
        return;
      }
      dispatch({ type: "selectTask", payload: { id } });
    },
    [state.form.isDirty, state.selectedTaskId]
  );

  const requestDeleteTask = useCallback(
    (id: string) => {
      const dirtyTarget = state.form.isDirty && state.form.originalTaskId === id ? " Unsaved draft changes will also be discarded." : "";
      dispatch({
        type: "openConfirm",
        payload: {
          type: "delete",
          title: copy.dialog.deleteTitle,
          message: `${copy.dialog.deleteMessage}${dirtyTarget}`,
          targetId: id
        }
      });
    },
    [state.form.isDirty, state.form.originalTaskId]
  );

  const requestReset = useCallback(() => {
    dispatch({
      type: "openConfirm",
      payload: {
        type: "reset",
        title: copy.dialog.resetTitle,
        message: copy.dialog.resetMessage
      }
    });
  }, []);

  const cancelDraft = useCallback(() => {
    dispatch({ type: "cancelDraft" });
  }, []);

  const submitDraft = useCallback(async () => {
    if (!state.form.draftTask) {
      return;
    }

    const normalized = normalizeTaskDraft(state.form.draftTask);
    const errors = validateTaskDraft(normalized, state.members);
    const firstError = Object.keys(errors)[0] as TaskFormField | undefined;
    if (firstError) {
      dispatch({ type: "validateDraft" });
      dispatch({ type: "showToast", payload: { type: "error", message: copy.toast.validationError } });
      window.requestAnimationFrame(() => {
        const element = document.querySelector<HTMLElement>(`[data-field="${firstError}"]`);
        element?.focus();
      });
      return;
    }

    dispatch({ type: "submitDraftStart" });
    try {
      await delay(180);
      dispatch({
        type: "submitDraftSuccess",
        payload: {
          ...normalized,
          updatedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Task save failed.";
      dispatch({ type: "submitDraftError", payload: message });
    }
  }, [state.form.draftTask, state.members]);

  const closeDialog = useCallback(() => {
    dispatch({ type: "closeConfirm" });
  }, []);

  const confirmDialog = useCallback(() => {
    const dialog = state.confirmDialog;
    if (!dialog) {
      return;
    }

    if (dialog.type === "delete" && dialog.targetId) {
      dispatch({ type: "deleteTask", payload: { id: dialog.targetId } });
      return;
    }

    if (dialog.type === "reset") {
      const workspace = resetWorkspace(state.theme);
      clearState();
      saveState(workspace);
      dispatch({ type: "resetWorkspace", payload: workspace });
      return;
    }

    if (dialog.type === "discardChanges") {
      const targetId = state.pendingTaskId ?? dialog.targetId;
      if (targetId === "__new__") {
        dispatch({ type: "createTask" });
        dispatch({ type: "closeConfirm" });
        return;
      }
      if (targetId) {
        dispatch({ type: "selectTask", payload: { id: targetId } });
        return;
      }
      dispatch({ type: "cancelDraft" });
      dispatch({ type: "closeConfirm" });
      return;
    }

    dispatch({ type: "closeConfirm" });
  }, [state.confirmDialog, state.pendingTaskId, state.theme]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveWorkspace();
        return;
      }

      if (event.key === "Escape") {
        if (state.confirmDialog) {
          dispatch({ type: "closeConfirm" });
        } else {
          dispatch({ type: "clearSelection" });
        }
        return;
      }

      if (event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (event.key.toLowerCase() === "n") {
        requestCreateTask();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [requestCreateTask, saveWorkspace, state.confirmDialog]);

  const contextValue = useMemo(
    () => ({
      state,
      dispatch,
      filteredTasks,
      sortedTasks,
      stats,
      chartData,
      healthData,
      allTags,
      searchInputRef,
      bootstrapError,
      actions: {
        bootstrap,
        saveWorkspace,
        exportJson,
        importFile,
        toggleTheme,
        requestCreateTask,
        requestSelectTask,
        requestDeleteTask,
        requestReset,
        submitDraft,
        cancelDraft,
        confirmDialog,
        closeDialog
      }
    }),
    [
      allTags,
      bootstrap,
      bootstrapError,
      cancelDraft,
      chartData,
      closeDialog,
      confirmDialog,
      exportJson,
      filteredTasks,
      healthData,
      importFile,
      requestCreateTask,
      requestDeleteTask,
      requestReset,
      requestSelectTask,
      saveWorkspace,
      sortedTasks,
      state,
      stats,
      submitDraft,
      toggleTheme
    ]
  );

  const isBootLoading = state.loadStatus === "idle" || state.loadStatus === "loading";

  return (
    <CommandCenterContext.Provider value={contextValue}>
      {isBootLoading ? (
        <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-[var(--text)]">
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow)]">
            <div className="mx-auto mb-4 h-2 w-24 rounded-full bg-[var(--accent)]" />
            <h1 className="text-xl font-semibold">{copy.states.loadingTitle}</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">{copy.states.loadingBody}</p>
          </div>
        </main>
      ) : state.loadStatus === "error" ? (
        <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-[var(--text)]">
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow)]">
            <h1 className="text-xl font-semibold">{copy.states.errorTitle}</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">{state.errorMessage}</p>
            <button type="button" onClick={() => void bootstrap()} className="mt-5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white">
              {copy.states.retry}
            </button>
          </div>
        </main>
      ) : (
        <>
          <Header />
          <motion.main
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6 lg:px-8"
          >
            {bootstrapError ? (
              <div className="flex flex-col gap-3 rounded-lg border border-[var(--danger)] bg-[var(--danger-soft)] p-4 text-sm text-[var(--text)] sm:flex-row sm:items-center sm:justify-between">
                <p>{bootstrapError}</p>
                <button type="button" onClick={() => void bootstrap()} className="rounded-lg border border-[var(--danger)] px-3 py-2 font-semibold text-[var(--danger)]">
                  {copy.states.retry}
                </button>
              </div>
            ) : null}
            <StatCards />
            <div className="grid gap-5 xl:grid-cols-[0.95fr_1.55fr]">
              <HealthScene3D />
              <ChartsPanel />
            </div>
            <FiltersBar />
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
              <KanbanBoard />
              <TaskDetailsPanel />
            </div>
            <ActivityLog />
          </motion.main>
          <Toast />
          <ConfirmDialog />
        </>
      )}
    </CommandCenterContext.Provider>
  );
}
