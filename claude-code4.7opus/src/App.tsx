import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { motion } from "framer-motion";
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
import { buildDefaultWorkspace } from "./data";
import { t } from "./i18n";
import {
  fetchInitialWorkspace,
  importWorkspaceFromJson,
  saveWorkspace as apiSaveWorkspace
} from "./mockApi";
import { buildInitialState, reducer } from "./reducer";
import {
  getChartData,
  getDashboardStats,
  getFilteredTasks,
  getHealthSceneData,
  getSortedTasks
} from "./selectors";
import { loadState, saveState } from "./storage";
import type { Filters, SortKey, Task, TaskFormField, ThemeMode } from "./types";
import { normalizeTaskDraft, validateTaskDraft } from "./validation";

const TOAST_DURATION = 2800;
const MAX_IMPORT_BYTES = 1024 * 1024;

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTasks = useMemo(
    () => getFilteredTasks(state.tasks, state.filters),
    [state.tasks, state.filters]
  );
  const sortedTasks = useMemo(
    () => getSortedTasks(filteredTasks, state.sortKey),
    [filteredTasks, state.sortKey]
  );
  const stats = useMemo(() => getDashboardStats(filteredTasks), [filteredTasks]);
  const chartData = useMemo(
    () => getChartData(filteredTasks, state.members),
    [filteredTasks, state.members]
  );
  const sceneData = useMemo(() => getHealthSceneData(stats), [stats]);

  const showToast = useCallback(
    (type: "success" | "error" | "info", message: string) => {
      dispatch({ type: "showToast", payload: { type, message } });
    },
    []
  );

  useEffect(() => {
    if (!state.toast) return;
    const id = window.setTimeout(
      () => dispatch({ type: "hideToast" }),
      TOAST_DURATION
    );
    return () => window.clearTimeout(id);
  }, [state.toast]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  const bootstrap = useCallback(async () => {
    dispatch({ type: "loadStart" });
    try {
      const local = loadState();
      if (local) {
        dispatch({ type: "loadSuccess", payload: local });
        return;
      }
      const remote = await fetchInitialWorkspace();
      dispatch({ type: "loadSuccess", payload: remote });
    } catch (err) {
      const fallback = buildDefaultWorkspace();
      dispatch({ type: "loadSuccess", payload: fallback });
      dispatch({
        type: "loadError",
        payload: err instanceof Error ? err.message : String(err)
      });
      showToast("error", t.toast.loadFailed);
    }
  }, [showToast]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const handleSave = useCallback(async () => {
    dispatch({ type: "saveStart" });
    try {
      const payload = {
        version: 1 as const,
        tasks: state.tasks,
        logs: state.logs,
        theme: state.theme
      };
      const result = await apiSaveWorkspace(payload);
      saveState(payload);
      dispatch({ type: "saveSuccess", payload: { savedAt: result.savedAt } });
      showToast("success", t.toast.workspaceSaved);
    } catch (err) {
      dispatch({
        type: "saveError",
        payload: err instanceof Error ? err.message : String(err)
      });
      showToast("error", t.toast.workspaceSaveFailed);
    }
  }, [state.tasks, state.logs, state.theme, showToast]);

  const handleExport = useCallback(() => {
    const payload = {
      version: 1 as const,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-project-command-center-workspace.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("success", t.toast.exportSuccess);
  }, [state.tasks, state.logs, state.theme, showToast]);

  const handleImportFile = useCallback(
    async (file: File) => {
      if (file.size > MAX_IMPORT_BYTES) {
        showToast("error", t.toast.importTooLarge);
        return;
      }
      dispatch({ type: "importStart" });
      let parsed: unknown;
      try {
        const text = await file.text();
        parsed = JSON.parse(text);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "JSON parse error";
        dispatch({ type: "importError", payload: msg });
        showToast("error", `${t.toast.importFailed}: ${msg}`);
        return;
      }
      try {
        const payload = await importWorkspaceFromJson(parsed);
        dispatch({ type: "importSuccess", payload });
        showToast("success", t.toast.importSuccess);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Validation failed";
        dispatch({ type: "importError", payload: msg });
        showToast("error", `${t.toast.importFailed}: ${msg}`);
      }
    },
    [showToast]
  );

  const handleReset = useCallback(() => {
    dispatch({
      type: "showConfirm",
      payload: {
        type: "reset",
        title: t.confirm.resetTitle,
        message: t.confirm.resetMessage
      }
    });
  }, []);

  const handleCreateTask = useCallback(() => {
    dispatch({ type: "createTask" });
    showToast("success", t.toast.taskCreated);
  }, [showToast]);

  const handleSelectTask = useCallback(
    (id: string) => {
      if (state.form.isDirty && state.selectedTaskId !== id) {
        dispatch({
          type: "showConfirm",
          payload: {
            type: "discardChanges",
            title: t.confirm.discardTitle,
            message: t.confirm.discardMessage,
            targetId: id
          }
        });
        return;
      }
      dispatch({ type: "selectTask", payload: { id } });
    },
    [state.form.isDirty, state.selectedTaskId]
  );

  const handleEditField = useCallback(
    (field: TaskFormField, value: unknown) => {
      dispatch({ type: "editDraftField", payload: { field, value } });
    },
    []
  );

  const handleTouchField = useCallback((field: TaskFormField) => {
    dispatch({ type: "touchDraftField", payload: { field } });
  }, []);

  const handleSubmitDraft = useCallback(() => {
    if (!state.form.draftTask) return;
    const draft = state.form.draftTask;
    const errors = validateTaskDraft(draft, state.members);
    if (Object.keys(errors).length > 0) {
      dispatch({ type: "validateDraft" });
      showToast("error", t.toast.formInvalid);
      return;
    }
    dispatch({ type: "submitDraftStart" });
    const normalized = normalizeTaskDraft(draft);
    const finalTask: Task = {
      ...normalized,
      updatedAt: new Date().toISOString()
    };
    dispatch({ type: "submitDraftSuccess", payload: finalTask });
    showToast("success", t.toast.taskUpdated);
  }, [state.form.draftTask, state.members, showToast]);

  const handleDeleteTask = useCallback(() => {
    if (!state.selectedTaskId) return;
    dispatch({
      type: "showConfirm",
      payload: {
        type: "delete",
        title: t.confirm.deleteTitle,
        message: t.confirm.deleteMessage,
        targetId: state.selectedTaskId
      }
    });
  }, [state.selectedTaskId]);

  const handleConfirm = useCallback(() => {
    const dialog = state.confirmDialog;
    if (!dialog) return;
    dispatch({ type: "hideConfirm" });
    if (dialog.type === "delete" && dialog.targetId) {
      dispatch({ type: "deleteTask", payload: { id: dialog.targetId } });
      showToast("success", t.toast.taskDeleted);
    } else if (dialog.type === "reset") {
      dispatch({ type: "resetWorkspace" });
      showToast("success", t.toast.resetDone);
    } else if (dialog.type === "discardChanges" && dialog.targetId) {
      dispatch({ type: "selectTask", payload: { id: dialog.targetId } });
    }
  }, [state.confirmDialog, showToast]);

  const handleConfirmCancel = useCallback(() => {
    dispatch({ type: "hideConfirm" });
  }, []);

  const handleSetTheme = useCallback(() => {
    const next: ThemeMode = state.theme === "dark" ? "light" : "dark";
    dispatch({ type: "setTheme", payload: next });
  }, [state.theme]);

  const handleSetFilters = useCallback((patch: Partial<Filters>) => {
    dispatch({ type: "setFilters", payload: patch });
  }, []);
  const handleClearFilters = useCallback(() => {
    dispatch({ type: "clearFilters" });
  }, []);
  const handleSetSort = useCallback((key: SortKey) => {
    dispatch({ type: "setSortKey", payload: key });
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        handleSave();
        return;
      }
      if (isTyping) return;
      if (e.key === "Escape") {
        if (state.confirmDialog) {
          dispatch({ type: "hideConfirm" });
        } else if (state.selectedTaskId) {
          dispatch({ type: "selectTask", payload: { id: null } });
        }
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        handleCreateTask();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [
    handleSave,
    handleCreateTask,
    state.confirmDialog,
    state.selectedTaskId
  ]);

  return (
    <div className="min-h-screen text-[var(--text)]">
      <Header
        theme={state.theme}
        loadStatus={state.loadStatus}
        saveStatus={state.saveStatus}
        onSave={handleSave}
        onExport={handleExport}
        onImportClick={() => fileInputRef.current?.click()}
        onReset={handleReset}
        onCreateTask={handleCreateTask}
        onToggleTheme={handleSetTheme}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImportFile(file);
          e.target.value = "";
        }}
      />

      {state.loadStatus === "loading" && state.tasks.length === 0 ? (
        <main className="mx-auto max-w-[1440px] p-6">
          <LoadingSkeleton />
        </main>
      ) : state.loadStatus === "error" && state.tasks.length === 0 ? (
        <main className="mx-auto max-w-[1440px] p-6">
          <ErrorState
            message={state.errorMessage ?? "Failed to load workspace"}
            onRetry={bootstrap}
          />
        </main>
      ) : (
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto flex max-w-[1440px] flex-col gap-4 p-4 md:p-6"
        >
          <StatCards stats={stats} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <HealthScene3D data={sceneData} theme={state.theme} />
            </div>
            <div>
              <ChartsPanel data={chartData} />
            </div>
          </div>

          <FiltersBar
            filters={state.filters}
            sortKey={state.sortKey}
            members={state.members}
            tasks={state.tasks}
            searchInputRef={searchInputRef}
            onChange={handleSetFilters}
            onClear={handleClearFilters}
            onSortChange={handleSetSort}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <KanbanBoard
                tasks={sortedTasks}
                members={state.members}
                selectedTaskId={state.selectedTaskId}
                onSelectTask={handleSelectTask}
              />
            </div>
            <div>
              <TaskDetailsPanel
                form={state.form}
                members={state.members}
                onEdit={handleEditField}
                onTouch={handleTouchField}
                onSave={handleSubmitDraft}
                onCancel={() => dispatch({ type: "cancelDraft" })}
                onReset={() => dispatch({ type: "resetDraft" })}
                onDelete={handleDeleteTask}
              />
            </div>
          </div>

          <ActivityLog logs={state.logs} />
        </motion.main>
      )}

      <Toast
        toast={state.toast}
        onDismiss={() => dispatch({ type: "hideToast" })}
      />
      <ConfirmDialog
        state={state.confirmDialog}
        onConfirm={handleConfirm}
        onCancel={handleConfirmCancel}
      />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]" />
      </div>
      <div className="h-12 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]" />
      <div className="h-96 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]" />
    </div>
  );
}

function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--danger)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow)]">
      <div className="text-3xl" aria-hidden="true">
        ⚠
      </div>
      <div className="text-sm font-semibold text-[var(--text)]">
        {t.header.statusError}
      </div>
      <div className="text-xs text-[var(--muted)]">{message}</div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
      >
        {t.retry}
      </button>
    </div>
  );
}
