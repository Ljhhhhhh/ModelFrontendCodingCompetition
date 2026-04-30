import { useMemo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppState, useWorkspaceSave } from "./appContext";
import {
  getFilteredTasks,
  getSortedTasks,
  getDashboardStats,
  getChartData,
  getHealthSceneData,
} from "./selectors";
import { members as memberData } from "./data";
import type { WorkspacePayload } from "./types";
import { importWorkspaceFromJson, fetchInitialWorkspace } from "./mockApi";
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
import EmptyState from "./components/EmptyState";
import { DICT } from "./i18n";

export function AppLayout() {
  const { state, dispatch } = useAppState();
  const { handleSave } = useWorkspaceSave();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredTasks = useMemo(
    () => getFilteredTasks(state.tasks, state.filters),
    [state.tasks, state.filters]
  );

  const displayedTasks = useMemo(
    () => getSortedTasks(filteredTasks, state.sortKey),
    [filteredTasks, state.sortKey]
  );

  const stats = useMemo(
    () => getDashboardStats(filteredTasks),
    [filteredTasks]
  );

  const chartData = useMemo(
    () => getChartData(filteredTasks),
    [filteredTasks]
  );

  const healthData = useMemo(
    () => getHealthSceneData(filteredTasks, stats),
    [filteredTasks, stats]
  );

  const memberMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const mb of memberData) {
      m[mb.id] = mb.name;
    }
    return m;
  }, []);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    for (const t of state.tasks) {
      for (const tag of t.tags) {
        s.add(tag);
      }
    }
    return [...s].sort();
  }, [state.tasks]);

  const handleExport = useCallback(() => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workspace-export.json";
    a.click();
    URL.revokeObjectURL(url);
    dispatch({
      type: "showToast",
      payload: { type: "success", message: DICT.toast.workspaceExported },
    });
  }, [state, dispatch]);

  const handleImport = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 1024 * 1024) {
        dispatch({
          type: "showToast",
          payload: { type: "error", message: DICT.toast.fileSizeError },
        });
        return;
      }

      try {
        const text = await file.text();
        const parsed = JSON.parse(text);

        dispatch({ type: "importStart" });
        const validated = await importWorkspaceFromJson(parsed);
        dispatch({ type: "importSuccess", payload: validated });
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : DICT.toast.importError;
        dispatch({
          type: "importError",
          payload:
            err instanceof SyntaxError
              ? DICT.toast.jsonParseError
              : msg,
        });
      }
    },
    [dispatch]
  );

  const handleReset = useCallback(() => {
    dispatch({
      type: "showConfirmDialog",
      payload: {
        type: "reset",
        title: DICT.confirm.resetTitle,
        message: DICT.confirm.resetMessage,
      },
    });
  }, [dispatch]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const tag = target.tagName.toLowerCase();
      const isEditable =
        tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (!isEditable) {
          handleSave();
        }
      }
      if (e.key === "Escape") {
        if (state.confirmDialog) {
          dispatch({ type: "dismissConfirmDialog" });
          return;
        }
        if (state.selectedTaskId && !state.form.isDirty) {
          dispatch({ type: "resetDraft" });
        }
      }
      if (e.key === "/" && !isEditable) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "n" && !isEditable) {
        e.preventDefault();
        dispatch({ type: "createTask" });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch, handleSave, state.confirmDialog, state.selectedTaskId, state.form.isDirty]);

  if (state.loadStatus === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--accent)] border-t-transparent mx-auto mb-4" />
          <p className="text-[var(--muted)]">{DICT.common.loading}</p>
        </div>
      </div>
    );
  }

  if (state.loadStatus === "error" && state.tasks.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg)]">
        <div className="text-center">
          <p className="text-[var(--danger)] text-lg mb-4">
            {state.errorMessage || DICT.common.error}
          </p>
          <button
            onClick={() => {
              dispatch({ type: "loadStart" });
              fetchInitialWorkspace()
                .then((data) => dispatch({ type: "loadSuccess", payload: data }))
                .catch((e) =>
                  dispatch({
                    type: "loadError",
                    payload: e instanceof Error ? e.message : "Load failed",
                  })
                );
            }}
            className="px-6 py-2 rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
          >
            {DICT.common.retry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[var(--bg)]"
    >
      <Header
        onSave={handleSave}
        onExport={handleExport}
        onImport={handleImport}
        onReset={handleReset}
        searchInputRef={searchInputRef}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <StatCards stats={stats} />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <HealthScene3D data={healthData} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <ChartsPanel
              data={chartData}
              memberMap={memberMap}
            />
          </motion.div>
        </div>

        <FiltersBar
          allTags={allTags}
          searchInputRef={searchInputRef}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {displayedTasks.length === 0 ? (
              <EmptyState />
            ) : (
              <KanbanBoard
                tasks={displayedTasks}
                memberMap={memberMap}
              />
            )}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <TaskDetailsPanel />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <ActivityLog />
        </motion.div>
      </main>

      <AnimatePresence>
        {state.toast && <Toast />}
        {state.confirmDialog && <ConfirmDialog />}
      </AnimatePresence>
    </motion.div>
  );
}
