import React, { useReducer, useEffect, useCallback, useRef, useMemo } from "react";
import { AppState, Action, WorkspacePayload } from "./types";
import { appReducer, initialState } from "./reducer";
import { loadState, saveState, loadTheme } from "./storage";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson } from "./mockApi";
import { getFilteredTasks, getSortedTasks, getDashboardStats, getChartData, getHealthSceneData } from "./selectors";
import { validateTaskDraft, normalizeTaskDraft } from "./validation";
import { i18n } from "./i18n";
import { members } from "./data";
import { Header } from "./components/Header";
import { StatCards } from "./components/StatCards";
import { HealthScene3D } from "./components/HealthScene3D";
import { ChartsPanel } from "./components/ChartsPanel";
import { FiltersBar } from "./components/FiltersBar";
import { KanbanBoard } from "./components/KanbanBoard";
import { TaskDetailsPanel } from "./components/TaskDetailsPanel";
import { ActivityLog } from "./components/ActivityLog";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { Toast } from "./components/Toast";
import { EmptyState } from "./components/EmptyState";
import { motion } from "framer-motion";

const AppContext = React.createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({ state: initialState, dispatch: () => {} });

function AppContent() {
  const [state, dispatch] = useReducer(appReducer, {
    ...initialState,
    theme: loadTheme(),
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const bootstrap = useCallback(async () => {
    dispatch({ type: "loadStart" });

    try {
      const stored = loadState();
      if (stored) {
        dispatch({ type: "loadSuccess", payload: stored });
        return;
      }
    } catch {
      // localStorage corrupted, proceed to mock API
    }

    try {
      const payload = await fetchInitialWorkspace();
      dispatch({ type: "loadSuccess", payload });
    } catch (err) {
      const defaultPayload: WorkspacePayload = {
        version: 1,
        tasks: [],
        logs: [],
        theme: state.theme,
      };
      dispatch({ type: "loadSuccess", payload: defaultPayload });
      dispatch({
        type: "showToast",
        payload: { type: "error", message: i18n.toast.loadError },
      });
    }
  }, [state.theme]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  const handleSave = useCallback(async () => {
    dispatch({ type: "saveStart" });
    try {
      const payload: WorkspacePayload = {
        version: 1,
        tasks: state.tasks,
        logs: state.logs,
        theme: state.theme,
      };
      await saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: "saveSuccess", payload: { savedAt: new Date().toISOString() } });
      dispatch({
        type: "showToast",
        payload: { type: "success", message: i18n.toast.saveSuccess },
      });
    } catch (err) {
      dispatch({
        type: "saveError",
        payload: err instanceof Error ? err.message : "Save failed",
      });
      dispatch({
        type: "showToast",
        payload: { type: "error", message: i18n.toast.saveError },
      });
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
    a.download = "workspace-export.json";
    a.click();
    URL.revokeObjectURL(url);
    dispatch({
      type: "showToast",
      payload: { type: "success", message: i18n.toast.saveSuccess },
    });
  }, [state.tasks, state.logs, state.theme]);

  const handleImport = useCallback(async (file: File) => {
    if (file.size > 1024 * 1024) {
      dispatch({
        type: "showToast",
        payload: { type: "error", message: i18n.toast.importSizeError },
      });
      return;
    }

    dispatch({ type: "showConfirmDialog", payload: {
      type: "import",
      title: i18n.confirmDialog.import.title,
      message: i18n.confirmDialog.import.message,
    }});

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      dispatch({ type: "importStart" });

      try {
        const validated = await importWorkspaceFromJson(parsed);
        dispatch({ type: "importSuccess", payload: validated });
        dispatch({ type: "cancelConfirm" });
        dispatch({
          type: "showToast",
          payload: { type: "success", message: i18n.toast.importSuccess },
        });
      } catch (err) {
        dispatch({
          type: "importError",
          payload: err instanceof Error ? err.message : "Import failed",
        });
        dispatch({ type: "cancelConfirm" });
        dispatch({
          type: "showToast",
          payload: { type: "error", message: i18n.toast.importError },
        });
      }
    } catch {
      dispatch({
        type: "showToast",
        payload: { type: "error", message: i18n.toast.importParseError },
      });
    }
  }, []);

  const handleReset = useCallback(async () => {
    dispatch({ type: "showConfirmDialog", payload: {
      type: "reset",
      title: i18n.confirmDialog.reset.title,
      message: i18n.confirmDialog.reset.message,
    }});
  }, []);

  const confirmReset = useCallback(async () => {
    const currentTheme = state.theme;
    const payload = await fetchInitialWorkspace();
    dispatch({ type: "loadSuccess", payload: { ...payload, theme: currentTheme } });
    dispatch({ type: "cancelConfirm" });
    dispatch({
      type: "showToast",
      payload: { type: "success", message: i18n.toast.resetSuccess },
    });
  }, [state.theme]);

  const handleDeleteTask = useCallback((id: string) => {
    if (state.form.isDirty && state.form.originalTaskId === id) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: i18n.confirmDialog.discardChanges.title,
          message: i18n.confirmDialog.discardChanges.message,
          targetId: id,
        },
      });
    } else {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "delete",
          title: i18n.confirmDialog.delete.title,
          message: i18n.confirmDialog.delete.message,
          targetId: id,
        },
      });
    }
  }, [state.form.isDirty, state.form.originalTaskId]);

  const confirmDelete = useCallback(() => {
    if (state.confirmDialog?.targetId) {
      dispatch({ type: "deleteTask", payload: { id: state.confirmDialog.targetId } });
      dispatch({
        type: "showToast",
        payload: { type: "success", message: i18n.toast.deleteSuccess },
      });
    }
    dispatch({ type: "cancelConfirm" });
  }, [state.confirmDialog]);

  const handleSubmitDraft = useCallback(async () => {
    if (!state.form.draftTask) return;

    dispatch({ type: "validateDraft" });
    const errors = validateTaskDraft(state.form.draftTask, state.members);

    if (Object.keys(errors).length > 0) {
      dispatch({
        type: "showToast",
        payload: { type: "error", message: i18n.toast.draftSaveError },
      });
      return;
    }

    dispatch({ type: "submitDraftStart" });

    const normalized = normalizeTaskDraft(state.form.draftTask);
    const updatedTask = {
      ...normalized,
      updatedAt: new Date().toISOString(),
    };

    dispatch({ type: "submitDraftSuccess", payload: updatedTask });
    dispatch({
      type: "showToast",
      payload: { type: "success", message: i18n.toast.draftSaveSuccess },
    });
  }, [state.form.draftTask, state.members]);

  const handleCancelDraft = useCallback(() => {
    if (state.form.isDirty) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: i18n.confirmDialog.discardChanges.title,
          message: i18n.confirmDialog.discardChanges.message,
        },
      });
    } else {
      dispatch({ type: "cancelDraft" });
      dispatch({ type: "selectTask", payload: { id: "" } });
      dispatch({ type: "resetDraft" });
    }
  }, [state.form.isDirty]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }

      if (e.key === "Escape") {
        if (state.confirmDialog) {
          dispatch({ type: "cancelConfirm" });
        } else if (state.selectedTaskId) {
          if (state.form.isDirty) {
            handleCancelDraft();
          } else {
            dispatch({ type: "resetDraft" });
            dispatch({ type: "selectTask", payload: { id: "" } });
          }
        }
      }

      if (e.key === "/" && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }

      if (e.key === "n" && !isInput) {
        e.preventDefault();
        dispatch({ type: "createTask" });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave, state.confirmDialog, state.selectedTaskId, state.form.isDirty, handleCancelDraft]);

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

  const chartData = useMemo(
    () => getChartData(filteredTasks, state.members),
    [filteredTasks, state.members]
  );

  const healthData = useMemo(
    () => getHealthSceneData(filteredTasks),
    [filteredTasks]
  );

  if (state.loadStatus === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: "var(--bg)" }}>
        <div className="text-center">
          <div className="text-2xl font-semibold" style={{ color: "var(--text)" }}>
            {i18n.loading.dashboard}
          </div>
        </div>
      </div>
    );
  }

  if (state.loadStatus === "error") {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: "var(--bg)" }}>
        <div className="text-center">
          <div className="text-xl font-semibold mb-4" style={{ color: "var(--danger)" }}>
            {i18n.loading.error}
          </div>
          <button
            onClick={bootstrap}
            className="px-4 py-2 rounded-lg font-medium"
            style={{ backgroundColor: "var(--accent)", color: "#fff" }}
          >
            {i18n.loading.retry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="min-h-screen p-4 md:p-6 lg:p-8"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <Header
            onSave={handleSave}
            onExport={handleExport}
            onImport={handleImport}
            onReset={handleReset}
            searchInputRef={searchInputRef}
            fileInputRef={fileInputRef}
          />

          <StatCards stats={stats} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <HealthScene3D data={healthData} />
            <ChartsPanel data={chartData} />
          </div>

          <FiltersBar searchInputRef={searchInputRef} />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <KanbanBoard tasks={sortedTasks} />
            </div>
            <div>
              <TaskDetailsPanel
                onSubmitDraft={handleSubmitDraft}
                onCancelDraft={handleCancelDraft}
                onDeleteTask={handleDeleteTask}
              />
            </div>
          </div>

          <ActivityLog logs={state.logs} />
        </div>

        {state.toast && (
          <Toast
            type={state.toast.type}
            message={state.toast.message}
            onClose={() => dispatch({ type: "hideToast" })}
          />
        )}

        {state.confirmDialog && (
          <ConfirmDialog
            title={state.confirmDialog.title}
            message={state.confirmDialog.message}
            onConfirm={
              state.confirmDialog.type === "delete"
                ? confirmDelete
                : state.confirmDialog.type === "reset"
                ? confirmReset
                : state.confirmDialog.type === "discardChanges"
                ? () => {
                    dispatch({ type: "confirmDiscard" });
                    dispatch({
                      type: "showToast",
                      payload: { type: "info", message: i18n.toast.discardChanges },
                    });
                  }
                : () => {
                    dispatch({ type: "cancelConfirm" });
                  }
            }
            onCancel={() => dispatch({ type: "cancelConfirm" })}
          />
        )}
      </motion.div>
    </AppContext.Provider>
  );
}

export default function App() {
  return <AppContent />;
}

export { AppContext };
