import React, { useReducer, useEffect, useCallback, useRef, useMemo } from "react";
import { AppState, Action, WorkspacePayload } from "./types";
import { appReducer, initialState } from "./reducer";
import { loadState, saveState, loadTheme, clearState } from "./storage";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson } from "./mockApi";
import { initialTasks, initialLogs } from "./data";
import { getFilteredTasks, getSortedTasks, getDashboardStats, getChartData, getHealthSceneData } from "./selectors";
import { i18n } from "./i18n";
import Header from "./components/Header";
import StatCards from "./components/StatCards";
import HealthScene3D from "./components/HealthScene3D";
import ChartsPanel from "./components/ChartsPanel";
import FiltersBar from "./components/FiltersBar";
import KanbanBoard from "./components/KanbanBoard";
import TaskDetailsPanel from "./components/TaskDetailsPanel";
import ActivityLog from "./components/ActivityLog";
import ConfirmDialog from "./components/ConfirmDialog";
import Toast from "./components/Toast";

export const AppContext = React.createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function useAppContext() {
  const ctx = React.useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}

const defaultWorkspace: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: initialLogs,
  theme: "light",
};

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const searchRef = useRef<HTMLInputElement>(null);

  // Theme bootstrap
  useEffect(() => {
    const savedTheme = loadTheme();
    const theme = savedTheme ?? "light";
    document.documentElement.setAttribute("data-theme", theme);
    dispatch({ type: "setTheme", payload: theme });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  // Data bootstrap
  const bootstrap = useCallback(async () => {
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
      const message = err instanceof Error ? err.message : "Failed to load workspace";
      dispatch({ type: "loadError", payload: message });
      // fallback to default data
      dispatch({ type: "loadSuccess", payload: defaultWorkspace });
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // Keyboard shortcuts
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      if (isTyping) {
        if (e.key === "Escape") {
          dispatch({ type: "hideConfirmDialog" });
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleHeaderSave();
        return;
      }

      if (e.key === "Escape") {
        if (state.confirmDialog) {
          dispatch({ type: "hideConfirmDialog" });
        } else if (state.selectedTaskId) {
          if (state.form.isDirty) {
            dispatch({
              type: "showConfirmDialog",
              payload: {
                type: "discardChanges",
                title: i18n.confirmDialog.discardTitle,
                message: i18n.confirmDialog.discardMessage,
              },
            });
          } else {
            dispatch({ type: "cancelDraft" });
          }
        }
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        handleCreateTask();
        return;
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [state.confirmDialog, state.selectedTaskId, state.form.isDirty]);

  // Derived state
  const filtered = useMemo(() => getFilteredTasks(state.tasks, state.filters), [state.tasks, state.filters]);
  const sorted = useMemo(() => getSortedTasks(filtered, state.sortKey), [filtered, state.sortKey]);
  const stats = useMemo(() => getDashboardStats(filtered), [filtered]);
  const chartData = useMemo(() => getChartData(filtered, state.members), [filtered, state.members]);
  const healthData = useMemo(() => getHealthSceneData(filtered), [filtered]);

  // Actions
  const handleHeaderSave = useCallback(async () => {
    dispatch({ type: "saveStart" });
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme,
    };
    try {
      const result = await saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: "saveSuccess", payload: result });
      dispatch({
        type: "addLog",
        payload: {
          id: `l-${Date.now()}`,
          type: "save",
          message: "Saved workspace",
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Save failed";
      dispatch({ type: "saveError", payload: message });
    }
  }, [state.tasks, state.logs, state.theme]);

  const handleExport = useCallback(() => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orion-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    dispatch({ type: "showToast", payload: { type: "success", message: i18n.toast.exportSuccess } });
  }, [state.tasks, state.logs, state.theme]);

  const handleImport = useCallback(async (file: File) => {
    if (file.size > 1024 * 1024) {
      dispatch({ type: "showToast", payload: { type: "error", message: i18n.toast.fileTooLarge } });
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      dispatch({ type: "importStart" });
      const workspace = await importWorkspaceFromJson(parsed);
      dispatch({ type: "importSuccess", payload: workspace });
      dispatch({
        type: "addLog",
        payload: {
          id: `l-${Date.now()}`,
          type: "import",
          message: "Imported workspace",
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Import failed";
      dispatch({ type: "importError", payload: message });
    }
  }, []);

  const handleReset = useCallback(() => {
    clearState();
    dispatch({ type: "loadSuccess", payload: defaultWorkspace });
    dispatch({
      type: "addLog",
      payload: {
        id: `l-${Date.now()}`,
        type: "reset",
        message: "Reset workspace to default",
        timestamp: new Date().toISOString(),
      },
    });
    dispatch({ type: "showToast", payload: { type: "success", message: i18n.toast.resetSuccess } });
  }, []);

  const handleCreateTask = useCallback(() => {
    dispatch({ type: "createTask" });
    dispatch({
      type: "addLog",
      payload: {
        id: `l-${Date.now()}`,
        type: "create",
        message: "Created new task",
        timestamp: new Date().toISOString(),
      },
    });
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    dispatch({ type: "deleteTask", payload: { id } });
    dispatch({
      type: "addLog",
      payload: {
        id: `l-${Date.now()}`,
        type: "delete",
        message: "Deleted task",
        taskTitle: state.tasks.find((t) => t.id === id)?.title,
        timestamp: new Date().toISOString(),
      },
    });
    dispatch({ type: "showToast", payload: { type: "success", message: i18n.toast.taskDeleted } });
  }, [state.tasks]);

  const handleConfirmAction = useCallback(() => {
    const dialog = state.confirmDialog;
    if (!dialog) return;

    if (dialog.type === "delete" && dialog.targetId) {
      handleDeleteTask(dialog.targetId);
    } else if (dialog.type === "reset") {
      handleReset();
    } else if (dialog.type === "discardChanges") {
      dispatch({ type: "cancelDraft" });
    } else if (dialog.type === "import") {
      // handled separately
    }
    dispatch({ type: "hideConfirmDialog" });
  }, [state.confirmDialog, handleDeleteTask, handleReset]);

  const isLoading = state.loadStatus === "loading";
  const isError = state.loadStatus === "error" && state.tasks.length === 0;

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <Header
          onSave={handleHeaderSave}
          onExport={handleExport}
          onImport={handleImport}
          onReset={() =>
            dispatch({
              type: "showConfirmDialog",
              payload: {
                type: "reset",
                title: i18n.confirmDialog.resetTitle,
                message: i18n.confirmDialog.resetMessage,
              },
            })
          }
          onNewTask={handleCreateTask}
          saveStatus={state.saveStatus}
          loadStatus={state.loadStatus}
        />

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 px-4">
            <div className="w-10 h-10 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-4" />
            <h2 className="text-lg font-semibold">{i18n.loading.title}</h2>
            <p className="text-[var(--muted)] mt-1">{i18n.loading.description}</p>
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center justify-center py-24 px-4">
            <h2 className="text-lg font-semibold text-[var(--danger)]">{i18n.error.title}</h2>
            <p className="text-[var(--muted)] mt-1">{i18n.error.description}</p>
            <button
              className="mt-4 px-4 py-2 rounded-lg bg-[var(--accent)] text-white font-medium"
              onClick={bootstrap}
            >
              {i18n.buttons.retry}
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            <StatCards stats={stats} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <HealthScene3D data={healthData} />
              </div>
              <div className="lg:col-span-2">
                <ChartsPanel data={chartData} />
              </div>
            </div>

            <FiltersBar />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <KanbanBoard tasks={sorted} />
              </div>
              <div className="lg:col-span-1">
                <TaskDetailsPanel />
              </div>
            </div>

            <ActivityLog logs={state.logs} />
          </main>
        )}

        <ConfirmDialog
          open={!!state.confirmDialog}
          title={state.confirmDialog?.title ?? ""}
          message={state.confirmDialog?.message ?? ""}
          onConfirm={handleConfirmAction}
          onCancel={() => dispatch({ type: "hideConfirmDialog" })}
        />

        <Toast toast={state.toast} onClose={() => dispatch({ type: "hideToast" })} />
      </div>
    </AppContext.Provider>
  );
}
