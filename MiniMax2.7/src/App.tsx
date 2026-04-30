import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import { AppState, Action, Task, WorkspacePayload } from "./types";
import { appReducer, createInitialState } from "./reducer";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson } from "./mockApi";
import { saveState, loadState, clearState } from "./storage";
import { getFilteredTasks, getSortedTasks } from "./selectors";
import { i18n } from "./i18n";
import Header from "./components/Header";
import StatCards from "./components/StatCards";
import HealthScene3D from "./components/HealthScene3D";
import ChartsPanel from "./components/ChartsPanel";
import FiltersBar from "./components/FiltersBar";
import KanbanBoard from "./components/KanbanBoard";
import TaskDetailsPanel from "./components/TaskDetailsPanel";
import ActivityLog from "./components/ActivityLog";
import Toast from "./components/Toast";
import ConfirmDialog from "./components/ConfirmDialog";
import EmptyState from "./components/EmptyState";

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  filteredTasks: Task[];
  handleSave: () => Promise<void>;
  handleExport: () => void;
  handleImport: (file: File) => Promise<void>;
  handleReset: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}

function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, createInitialState());

  const filteredTasks = getFilteredTasks(state.tasks, state.filters);
  const sortedTasks = getSortedTasks(filteredTasks, state.sortKey);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  useEffect(() => {
    async function bootstrap() {
      dispatch({ type: "loadStart" });
      try {
        const stored = loadState();
        if (stored) {
          dispatch({ type: "loadSuccess", payload: stored });
          return;
        }
        const workspace = await fetchInitialWorkspace();
        dispatch({ type: "loadSuccess", payload: workspace });
      } catch {
        const workspace = await fetchInitialWorkspace();
        dispatch({ type: "loadSuccess", payload: workspace });
        dispatch({ type: "dismissToast" });
        setTimeout(() => {
          dispatch({ type: "dismissToast" });
        }, 3000);
      }
    }
    bootstrap();
  }, []);

  useEffect(() => {
    if (state.toast) {
      const timer = setTimeout(() => {
        dispatch({ type: "dismissToast" });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [state.toast]);

  const handleSave = useCallback(async () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme
    };
    dispatch({ type: "saveStart" });
    try {
      await saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: "saveSuccess", payload: { savedAt: new Date().toISOString() } });
    } catch {
      dispatch({ type: "saveError", payload: "Failed to save workspace" });
    }
  }, [state.tasks, state.logs, state.theme]);

  const handleExport = useCallback(() => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-project-workspace.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [state.tasks, state.logs, state.theme]);

  const handleImport = useCallback(async (file: File) => {
    if (file.size > 1024 * 1024) {
      dispatch({ type: "importError", payload: "File size exceeds 1MB" });
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      dispatch({ type: "importStart" });
      const workspace = await importWorkspaceFromJson(parsed);
      dispatch({ type: "importSuccess", payload: workspace });
    } catch {
      dispatch({ type: "importError", payload: "Invalid JSON file" });
    }
  }, []);

  const handleReset = useCallback(() => {
    clearState();
    dispatch({ type: "loadSuccess", payload: { version: 1, tasks: [], logs: [], theme: state.theme } });
    fetchInitialWorkspace().then(workspace => {
      dispatch({ type: "loadSuccess", payload: { ...workspace, theme: state.theme } });
      dispatch({ type: "dismissToast" });
      setTimeout(() => {
        dispatch({ type: "dismissToast" });
      }, 3000);
    });
  }, [state.theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT";

      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (!isInput) handleSave();
        return;
      }

      if (e.key === "Escape") {
        if (state.confirmDialog) {
          dispatch({ type: "dismissConfirmDialog" });
        } else if (state.selectedTaskId) {
          dispatch({ type: "deselectTask" });
        }
        return;
      }

      if (e.key === "/" && !isInput) {
        e.preventDefault();
        const searchInput = document.querySelector<HTMLInputElement>('[data-filter="query"]');
        searchInput?.focus();
        return;
      }

      if (e.key === "n" && !isInput) {
        e.preventDefault();
        dispatch({ type: "createTask" });
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [state.confirmDialog, state.selectedTaskId, handleSave]);

  const ctx: AppContextType = {
    state,
    dispatch,
    filteredTasks: sortedTasks,
    handleSave,
    handleExport,
    handleImport,
    handleReset
  };

  return <AppContext.Provider value={ctx}>{children}</AppContext.Provider>;
}

function Dashboard() {
  const { state, dispatch, filteredTasks } = useAppContext();

  if (state.loadStatus === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--accent)] border-t-transparent mx-auto mb-4" />
          <p className="text-[var(--muted)]">{i18n.loading.dashboard}</p>
          <button
            className="btn btn-primary mt-4"
            onClick={() => {
              dispatch({ type: "loadStart" });
              fetchInitialWorkspace().then(workspace => {
                dispatch({ type: "loadSuccess", payload: workspace });
              }).catch(() => {
                dispatch({ type: "loadError", payload: i18n.errors.loadFailed });
              });
            }}
          >
            {i18n.loading.retry}
          </button>
        </div>
      </div>
    );
  }

  if (state.loadStatus === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-center">
          <p className="text-[var(--danger)] mb-4">{state.errorMessage || i18n.errors.loadFailed}</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              dispatch({ type: "loadStart" });
              fetchInitialWorkspace().then(workspace => {
                dispatch({ type: "loadSuccess", payload: workspace });
              }).catch(() => {
                dispatch({ type: "loadError", payload: i18n.errors.loadFailed });
              });
            }}
          >
            {i18n.loading.retry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] p-4 md:p-6 lg:p-8">
      <Header />
      <main className="mt-6 space-y-6">
        <StatCards />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <HealthScene3D />
          </div>
          <div className="lg:col-span-2">
            <ChartsPanel />
          </div>
        </div>
        <FiltersBar />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {filteredTasks.length === 0 ? (
              <EmptyState />
            ) : (
              <KanbanBoard />
            )}
          </div>
          <div className="lg:col-span-1">
            <TaskDetailsPanel />
          </div>
        </div>
        <ActivityLog />
      </main>
      {state.toast && <Toast />}
      {state.confirmDialog && <ConfirmDialog />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}