import { useEffect, useMemo, useReducer, useRef } from "react";
import { motion } from "framer-motion";
import { ActivityLog } from "./components/ActivityLog";
import { ChartsPanel } from "./components/ChartsPanel";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { HealthScene } from "./components/HealthScene";
import { KanbanBoard } from "./components/KanbanBoard";
import { SettingsPanel } from "./components/SettingsPanel";
import { StatGrid } from "./components/StatGrid";
import { TaskDetailPanel } from "./components/TaskDetailPanel";
import { ToastHost } from "./components/ToastHost";
import { defaultData } from "./data/defaultData";
import { EMPTY_FILTERS } from "./lib/constants";
import {
  buildChartData,
  buildVisualizationData,
  calculateStats,
  collectTags,
  createActivityLog,
  filterTasks,
  groupTasksByStatus,
  loadFromStorage,
  parseImportedData,
  saveToStorage,
  serializeData,
  sortTasks
} from "./lib/taskEngine";
import { appReducer, createToast, initialState, type AppState } from "./store/appReducer";
import type { CommandCenterData, Task, TaskStatus } from "./types";

function initState(): AppState {
  if (typeof window === "undefined") {
    return initialState;
  }

  const restored = loadFromStorage(window.localStorage, defaultData);
  return appReducer(initialState, {
    type: "hydrate",
    data: restored.data,
    restored: restored.restored,
    error: restored.error
  });
}

export default function App() {
  const [state, dispatch] = useReducer(appReducer, undefined, initState);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const skipInitialSave = useRef(true);

  const filteredTasks = useMemo(
    () => sortTasks(filterTasks(state.data.tasks, state.filters), state.sort),
    [state.data.tasks, state.filters, state.sort]
  );
  const groupedTasks = useMemo(() => groupTasksByStatus(filteredTasks), [filteredTasks]);
  const stats = useMemo(() => calculateStats(filteredTasks), [filteredTasks]);
  const chartData = useMemo(
    () => buildChartData(filteredTasks, state.data.members),
    [filteredTasks, state.data.members]
  );
  const visualData = useMemo(() => buildVisualizationData(filteredTasks), [filteredTasks]);
  const selectedTask = useMemo(
    () => state.data.tasks.find((task) => task.id === state.selectedTaskId) || null,
    [state.data.tasks, state.selectedTaskId]
  );
  const tags = useMemo(() => collectTags(state.data.tasks), [state.data.tasks]);

  useEffect(() => {
    if (skipInitialSave.current) {
      skipInitialSave.current = false;
      return;
    }
    if (typeof window === "undefined") return;

    dispatch({ type: "setSaveStatus", saveStatus: "saving" });
    const handle = window.setTimeout(() => {
      const result = saveToStorage(window.localStorage, state.data);
      dispatch(
        result.ok
          ? { type: "setSaveStatus", saveStatus: "saved" }
          : { type: "setSaveStatus", saveStatus: "error", error: result.error }
      );
    }, 800);

    return () => window.clearTimeout(handle);
  }, [state.data]);

  useEffect(() => {
    const timers = state.toasts.map((toast) =>
      window.setTimeout(() => dispatch({ type: "dismissToast", toastId: toast.id }), 4200)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [state.toasts]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        handleManualSave();
      }
      if (event.key === "Escape") {
        dispatch({ type: "selectTask", taskId: null });
      }
      if (event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key.toLowerCase() === "n") {
        dispatch({ type: "createTask", now: nowIso() });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleManualSave = () => {
    if (typeof window === "undefined") return;
    const now = nowIso();
    const dataToSave: CommandCenterData = {
      ...state.data,
      project: { ...state.data.project, updatedAt: now },
      logs: [
        createActivityLog("save", "Saved command center data to localStorage.", now),
        ...state.data.logs
      ]
    };
    const result = saveToStorage(window.localStorage, dataToSave);
    if (result.ok) {
      dispatch({
        type: "replaceData",
        data: dataToSave,
        saveStatus: "saved",
        toast: createToast("success", "保存成功")
      });
    } else {
      dispatch({ type: "setSaveStatus", saveStatus: "error", error: result.error });
    }
  };

  const handleExport = () => {
    const blob = new Blob([serializeData(state.data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ai-project-command-center.json";
    anchor.click();
    URL.revokeObjectURL(url);
    dispatch({ type: "addToast", toast: createToast("success", "导出已生成") });
  };

  const requestImport = (raw: string) => {
    const parsed = parseImportedData(raw);
    if (!parsed.ok) {
      dispatch({ type: "addToast", toast: createToast("error", "导入失败", parsed.error) });
      return;
    }
    dispatch({
      type: "setConfirm",
      confirm: {
        kind: "import",
        title: "Import JSON data?",
        message: "This will replace the current project, tasks, members, logs, charts, and 3D health data.",
        confirmLabel: "Import",
        payload: parsed.data
      }
    });
  };

  const requestReset = () => {
    dispatch({
      type: "setConfirm",
      confirm: {
        kind: "reset",
        title: "Reset workspace?",
        message: "This will restore the built-in sample data and clear the selected task.",
        confirmLabel: "Reset"
      }
    });
  };

  const requestDelete = (task: Task) => {
    dispatch({
      type: "setConfirm",
      confirm: {
        kind: "delete",
        title: "Delete task?",
        message: `Delete "${task.title}" from the command center?`,
        confirmLabel: "Delete",
        payload: task
      }
    });
  };

  const confirmAction = () => {
    const now = nowIso();
    if (!state.confirm) return;

    if (state.confirm.kind === "delete") {
      const task = state.confirm.payload as Task | undefined;
      if (task) dispatch({ type: "deleteTask", taskId: task.id, now });
      return;
    }
    if (state.confirm.kind === "reset") {
      dispatch({ type: "resetData", now });
      return;
    }
    if (state.confirm.kind === "import") {
      dispatch({ type: "importData", data: state.confirm.payload as CommandCenterData, now });
    }
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    dispatch({ type: "updateTask", taskId, patch: { status }, now: nowIso() });
  };

  return (
    <div className="app-shell">
      <Header
        project={state.data.project}
        stats={stats}
        saveStatus={state.saveStatus}
        onSave={handleManualSave}
        onExport={handleExport}
        onReset={requestReset}
      />

      <motion.main
        className="dashboard"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <section className="overview-grid">
          <HealthScene
            visual={visualData}
            onRiskFocus={() => {
              dispatch({ type: "setFilters", filters: { risks: ["At Risk", "Blocked"] } });
              dispatch({ type: "addToast", toast: createToast("info", "已聚焦风险任务") });
            }}
          />
          <StatGrid stats={stats} />
        </section>

        <FilterBar
          filters={state.filters}
          sort={state.sort}
          members={state.data.members}
          tags={tags}
          totalCount={state.data.tasks.length}
          resultCount={filteredTasks.length}
          searchInputRef={searchInputRef}
          onFiltersChange={(filters) => dispatch({ type: "setFilters", filters })}
          onSortChange={(sort) => dispatch({ type: "setSort", sort })}
          onClear={() => dispatch({ type: "clearFilters" })}
        />

        <section className="analytics-grid">
          <ChartsPanel data={chartData} taskCount={filteredTasks.length} />
          <ActivityLog logs={state.data.logs} />
        </section>

        <section className="workspace-grid">
          <KanbanBoard
            groupedTasks={groupedTasks}
            members={state.data.members}
            selectedTaskId={state.selectedTaskId}
            onSelectTask={(taskId) => dispatch({ type: "selectTask", taskId })}
            onStatusChange={updateTaskStatus}
            onCreateTask={() => dispatch({ type: "createTask", now: nowIso() })}
          />
          <TaskDetailPanel
            task={selectedTask}
            members={state.data.members}
            onUpdate={(taskId, patch) => dispatch({ type: "updateTask", taskId, patch, now: nowIso() })}
            onCommit={(task) => dispatch({ type: "commitTaskUpdate", taskTitle: task.title, now: nowIso() })}
            onDelete={requestDelete}
            onClear={() => dispatch({ type: "selectTask", taskId: null })}
          />
        </section>

        <SettingsPanel
          saveStatus={state.saveStatus}
          storageError={state.storageError}
          onSave={handleManualSave}
          onExport={handleExport}
          onReset={requestReset}
          onImport={requestImport}
        />
      </motion.main>

      <ConfirmDialog
        confirm={state.confirm}
        onCancel={() => dispatch({ type: "setConfirm", confirm: null })}
        onConfirm={confirmAction}
      />
      <ToastHost
        toasts={state.toasts}
        onDismiss={(toastId) => dispatch({ type: "dismissToast", toastId })}
      />
    </div>
  );
}

function nowIso(): string {
  return new Date().toISOString();
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}
