import { defaultData } from "../data/defaultData";
import {
  createActivityLog,
  createTask,
  deleteTask,
  updateTask
} from "../lib/taskEngine";
import { EMPTY_FILTERS, DEFAULT_SORT } from "../lib/constants";
import type {
  CommandCenterData,
  ConfirmState,
  Filters,
  SortOption,
  Task,
  ToastMessage
} from "../types";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface AppState {
  data: CommandCenterData;
  selectedTaskId: string | null;
  filters: Filters;
  sort: SortOption;
  toasts: ToastMessage[];
  confirm: ConfirmState | null;
  saveStatus: SaveStatus;
  storageError?: string;
}

export type AppAction =
  | { type: "hydrate"; data: CommandCenterData; error?: string; restored: boolean }
  | { type: "selectTask"; taskId: string | null }
  | { type: "setFilters"; filters: Partial<Filters> }
  | { type: "clearFilters" }
  | { type: "setSort"; sort: SortOption }
  | { type: "createTask"; now: string }
  | { type: "updateTask"; taskId: string; patch: Partial<Task>; now: string }
  | { type: "commitTaskUpdate"; taskTitle: string; now: string }
  | { type: "deleteTask"; taskId: string; now: string }
  | { type: "importData"; data: CommandCenterData; now: string }
  | { type: "resetData"; now: string }
  | { type: "replaceData"; data: CommandCenterData; toast?: ToastMessage; saveStatus?: SaveStatus }
  | { type: "setConfirm"; confirm: ConfirmState | null }
  | { type: "setSaveStatus"; saveStatus: SaveStatus; error?: string }
  | { type: "addToast"; toast: ToastMessage }
  | { type: "dismissToast"; toastId: string };

export const initialState: AppState = {
  data: defaultData,
  selectedTaskId: null,
  filters: { ...EMPTY_FILTERS },
  sort: { ...DEFAULT_SORT },
  toasts: [],
  confirm: null,
  saveStatus: "idle"
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "hydrate": {
      const toasts = action.error
        ? [
            ...state.toasts,
            createToast("error", "恢复失败", action.error)
          ]
        : action.restored
          ? [...state.toasts, createToast("info", "已恢复本地数据")]
          : state.toasts;
      return {
        ...state,
        data: action.data,
        storageError: action.error,
        toasts
      };
    }
    case "selectTask":
      return { ...state, selectedTaskId: action.taskId };
    case "setFilters":
      return {
        ...state,
        filters: { ...state.filters, ...action.filters }
      };
    case "clearFilters":
      return { ...state, filters: { ...EMPTY_FILTERS } };
    case "setSort":
      return { ...state, sort: action.sort };
    case "createTask": {
      const created = createTask(state.data.tasks, state.data.members, action.now, {
        title: "New AI task",
        dueDate: action.now.slice(0, 10)
      });
      return {
        ...state,
        selectedTaskId: created.task.id,
        data: {
          ...state.data,
          project: { ...state.data.project, updatedAt: action.now },
          tasks: created.tasks,
          logs: [
            createActivityLog("create", "Created a new task.", action.now, created.task.title),
            ...state.data.logs
          ]
        },
        toasts: [...state.toasts, createToast("success", "任务已创建", created.task.title)]
      };
    }
    case "updateTask": {
      const currentTask = state.data.tasks.find((task) => task.id === action.taskId);
      const result = updateTask(state.data.tasks, action.taskId, action.patch, action.now);
      if (!result.ok) {
        return {
          ...state,
          toasts: [...state.toasts, createToast("error", "更新失败", result.error)]
        };
      }

      const statusChanged =
        currentTask && action.patch.status && currentTask.status !== result.task.status;
      return {
        ...state,
        data: {
          ...state.data,
          project: { ...state.data.project, updatedAt: action.now },
          tasks: result.tasks,
          logs: statusChanged
            ? [
                createActivityLog(
                  "status",
                  `Moved task from ${currentTask.status} to ${result.task.status}.`,
                  action.now,
                  result.task.title
                ),
                ...state.data.logs
              ]
            : state.data.logs
        }
      };
    }
    case "commitTaskUpdate":
      return {
        ...state,
        data: {
          ...state.data,
          project: { ...state.data.project, updatedAt: action.now },
          logs: [
            createActivityLog("update", "Saved task edits.", action.now, action.taskTitle),
            ...state.data.logs
          ]
        },
        toasts: [...state.toasts, createToast("success", "任务已保存", action.taskTitle)]
      };
    case "deleteTask": {
      const result = deleteTask(state.data.tasks, action.taskId);
      if (!result.ok) {
        return {
          ...state,
          toasts: [...state.toasts, createToast("error", "删除失败", result.error)]
        };
      }
      return {
        ...state,
        selectedTaskId: state.selectedTaskId === action.taskId ? null : state.selectedTaskId,
        confirm: null,
        data: {
          ...state.data,
          project: { ...state.data.project, updatedAt: action.now },
          tasks: result.tasks,
          logs: [
            createActivityLog("delete", "Deleted a task.", action.now, result.deletedTask.title),
            ...state.data.logs
          ]
        },
        toasts: [...state.toasts, createToast("success", "任务已删除", result.deletedTask.title)]
      };
    }
    case "importData":
      return {
        ...state,
        selectedTaskId: null,
        confirm: null,
        data: {
          ...action.data,
          project: { ...action.data.project, updatedAt: action.now },
          logs: [
            createActivityLog("import", "Imported command center JSON data.", action.now),
            ...action.data.logs
          ]
        },
        toasts: [...state.toasts, createToast("success", "导入成功")]
      };
    case "resetData":
      return {
        ...state,
        selectedTaskId: null,
        confirm: null,
        filters: { ...EMPTY_FILTERS },
        sort: { ...DEFAULT_SORT },
        data: {
          ...defaultData,
          project: { ...defaultData.project, updatedAt: action.now },
          logs: [
            createActivityLog("reset", "Reset workspace to default data.", action.now),
            ...defaultData.logs
          ]
        },
        toasts: [...state.toasts, createToast("success", "已重置为默认数据")]
      };
    case "replaceData":
      return {
        ...state,
        data: action.data,
        saveStatus: action.saveStatus || state.saveStatus,
        toasts: action.toast ? [...state.toasts, action.toast] : state.toasts
      };
    case "setConfirm":
      return { ...state, confirm: action.confirm };
    case "setSaveStatus":
      return {
        ...state,
        saveStatus: action.saveStatus,
        storageError: action.error,
        toasts:
          action.saveStatus === "error" && action.error
            ? [...state.toasts, createToast("error", "保存失败", action.error)]
            : state.toasts
      };
    case "addToast":
      return { ...state, toasts: [...state.toasts, action.toast] };
    case "dismissToast":
      return { ...state, toasts: state.toasts.filter((toast) => toast.id !== action.toastId) };
    default:
      return state;
  }
}

export function createToast(
  tone: ToastMessage["tone"],
  title: string,
  message?: string
): ToastMessage {
  return {
    id: `toast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    tone,
    title,
    message
  };
}
