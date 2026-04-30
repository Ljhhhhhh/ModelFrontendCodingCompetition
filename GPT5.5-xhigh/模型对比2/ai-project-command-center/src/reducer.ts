import { CURRENT_DATE, createDefaultWorkspace, members } from "./data";
import { copy } from "./i18n";
import type {
  Action,
  ActivityLog,
  AppState,
  Filters,
  FormState,
  Task,
  TaskFormField,
  WorkspacePayload
} from "./types";
import { normalizeTagsInput, validateTaskDraft } from "./validation";

export const defaultFilters: Filters = {
  query: "",
  status: "all",
  priority: "all",
  assigneeId: "all",
  riskLevel: "all",
  tag: "all"
};

const emptyForm: FormState = {
  draftTask: null,
  originalTaskId: null,
  isDirty: false,
  touchedFields: {},
  fieldErrors: {},
  isSubmitting: false
};

function cloneTask(task: Task): Task {
  return { ...task, tags: [...task.tags] };
}

function currentIso(): string {
  return new Date().toISOString();
}

function nextTaskId(tasks: Task[]): string {
  const maxId = tasks.reduce((max, task) => {
    const match = /^t(\d+)$/.exec(task.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `t${maxId + 1}`;
}

function nextLogId(logs: ActivityLog[]): string {
  const maxId = logs.reduce((max, log) => {
    const match = /^l(\d+)$/.exec(log.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `l${maxId + 1}`;
}

function prependLog(logs: ActivityLog[], log: Omit<ActivityLog, "id">): ActivityLog[] {
  return [{ ...log, id: nextLogId(logs) }, ...logs];
}

function buildNewTask(tasks: Task[]): Task {
  const now = currentIso();
  return {
    id: nextTaskId(tasks),
    title: "Untitled task",
    description: "",
    status: "Backlog",
    priority: "Medium",
    assigneeId: "m1",
    tags: ["new"],
    dueDate: "2026-01-30",
    estimateHours: 1,
    progress: 0,
    riskLevel: "Normal",
    createdAt: now,
    updatedAt: now
  };
}

function applyDraftField(draft: Task, field: TaskFormField, value: unknown): Task {
  switch (field) {
    case "tags":
      return { ...draft, tags: normalizeTagsInput(value) };
    case "estimateHours":
    case "progress":
      return { ...draft, [field]: Number(value) };
    case "status":
    case "priority":
    case "assigneeId":
    case "riskLevel":
    case "title":
    case "description":
    case "dueDate":
      return { ...draft, [field]: String(value) };
    default:
      return draft;
  }
}

export function workspaceFromState(state: AppState): WorkspacePayload {
  return {
    version: 1,
    tasks: state.tasks.map(cloneTask),
    logs: state.logs.map((log) => ({ ...log })),
    theme: state.theme
  };
}

export function createInitialState(): AppState {
  const workspace = createDefaultWorkspace("light");
  return {
    tasks: workspace.tasks,
    logs: workspace.logs,
    members,
    filters: { ...defaultFilters },
    sortKey: "dueDateAsc",
    selectedTaskId: null,
    theme: "light",
    form: { ...emptyForm },
    loadStatus: "idle",
    saveStatus: "idle",
    importStatus: "idle",
    errorMessage: null,
    toast: null,
    confirmDialog: null,
    pendingTaskId: null
  };
}

export const initialState = createInitialState();

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "loadStart":
      return { ...state, loadStatus: "loading", errorMessage: null };
    case "loadSuccess":
      return {
        ...state,
        tasks: action.payload.tasks.map(cloneTask),
        logs: action.payload.logs.map((log) => ({ ...log })),
        theme: action.payload.theme,
        loadStatus: "success",
        selectedTaskId: null,
        form: { ...emptyForm },
        errorMessage: null
      };
    case "loadError":
      return {
        ...state,
        loadStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload }
      };
    case "saveStart":
      return { ...state, saveStatus: "loading", errorMessage: null };
    case "saveSuccess": {
      const logs = prependLog(state.logs, {
        type: "save",
        message: copy.toast.saveSuccess,
        taskTitle: "Orion AI Launch",
        timestamp: action.payload.savedAt
      });
      return {
        ...state,
        logs,
        saveStatus: "success",
        toast: { type: "success", message: copy.toast.saveSuccess }
      };
    }
    case "saveError":
      return {
        ...state,
        saveStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload }
      };
    case "importStart":
      return { ...state, importStatus: "loading", errorMessage: null };
    case "importSuccess":
      return {
        ...state,
        tasks: action.payload.tasks.map(cloneTask),
        logs: prependLog(action.payload.logs, {
          type: "import",
          message: copy.toast.importSuccess,
          taskTitle: "Orion AI Launch",
          timestamp: currentIso()
        }),
        theme: action.payload.theme,
        importStatus: "success",
        selectedTaskId: null,
        form: { ...emptyForm },
        toast: { type: "success", message: copy.toast.importSuccess },
        errorMessage: null
      };
    case "importError":
      return {
        ...state,
        importStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload }
      };
    case "setTheme":
      return { ...state, theme: action.payload };
    case "setFilters":
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case "clearFilters":
      return { ...state, filters: { ...defaultFilters } };
    case "setSortKey":
      return { ...state, sortKey: action.payload };
    case "createTask": {
      const task = buildNewTask(state.tasks);
      const tasks = [...state.tasks, task];
      return {
        ...state,
        tasks,
        selectedTaskId: task.id,
        form: {
          draftTask: cloneTask(task),
          originalTaskId: task.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false
        },
        logs: prependLog(state.logs, {
          type: "create",
          message: "Created new task",
          taskTitle: task.title,
          timestamp: task.createdAt
        }),
        toast: { type: "info", message: "New task created" }
      };
    }
    case "deleteTask": {
      const target = state.tasks.find((task) => task.id === action.payload.id);
      const isSelected = state.selectedTaskId === action.payload.id;
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload.id),
        selectedTaskId: isSelected ? null : state.selectedTaskId,
        form: isSelected ? { ...emptyForm } : state.form,
        logs: target
          ? prependLog(state.logs, {
              type: "delete",
              message: "Deleted task",
              taskTitle: target.title,
              timestamp: currentIso()
            })
          : state.logs,
        toast: target ? { type: "success", message: copy.toast.taskDeleted } : state.toast,
        confirmDialog: null,
        pendingTaskId: null
      };
    }
    case "selectTask": {
      const task = state.tasks.find((item) => item.id === action.payload.id);
      if (!task) {
        return state;
      }
      return {
        ...state,
        selectedTaskId: task.id,
        form: {
          draftTask: cloneTask(task),
          originalTaskId: task.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false
        },
        pendingTaskId: null,
        confirmDialog: null
      };
    }
    case "editDraftField": {
      if (!state.form.draftTask) {
        return state;
      }
      const draftTask = applyDraftField(state.form.draftTask, action.payload.field, action.payload.value);
      return {
        ...state,
        form: {
          ...state.form,
          draftTask,
          isDirty: true,
          fieldErrors: validateTaskDraft(draftTask, state.members)
        }
      };
    }
    case "touchDraftField": {
      if (!state.form.draftTask) {
        return state;
      }
      return {
        ...state,
        form: {
          ...state.form,
          touchedFields: { ...state.form.touchedFields, [action.payload.field]: true },
          fieldErrors: validateTaskDraft(state.form.draftTask, state.members)
        }
      };
    }
    case "validateDraft": {
      if (!state.form.draftTask) {
        return state;
      }
      const fields: TaskFormField[] = [
        "title",
        "description",
        "status",
        "priority",
        "assigneeId",
        "tags",
        "dueDate",
        "estimateHours",
        "progress",
        "riskLevel"
      ];
      return {
        ...state,
        form: {
          ...state.form,
          touchedFields: fields.reduce<Partial<Record<TaskFormField, boolean>>>((acc, field) => {
            acc[field] = true;
            return acc;
          }, {}),
          fieldErrors: validateTaskDraft(state.form.draftTask, state.members)
        }
      };
    }
    case "submitDraftStart":
      return { ...state, form: { ...state.form, isSubmitting: true } };
    case "submitDraftSuccess": {
      const previous = state.tasks.find((task) => task.id === action.payload.id);
      const type = previous && previous.status !== action.payload.status ? "status" : "update";
      const message = type === "status" ? `Moved task to ${action.payload.status}` : "Updated task";
      return {
        ...state,
        tasks: state.tasks.map((task) => (task.id === action.payload.id ? cloneTask(action.payload) : task)),
        selectedTaskId: action.payload.id,
        form: {
          draftTask: cloneTask(action.payload),
          originalTaskId: action.payload.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false
        },
        logs: prependLog(state.logs, {
          type,
          message,
          taskTitle: action.payload.title,
          timestamp: action.payload.updatedAt
        }),
        toast: { type: "success", message: copy.toast.taskSaved }
      };
    }
    case "submitDraftError":
      return {
        ...state,
        form: { ...state.form, isSubmitting: false },
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload }
      };
    case "cancelDraft":
    case "resetDraft": {
      if (!state.form.originalTaskId) {
        return { ...state, form: { ...emptyForm } };
      }
      const task = state.tasks.find((item) => item.id === state.form.originalTaskId);
      return {
        ...state,
        form: task
          ? {
              draftTask: cloneTask(task),
              originalTaskId: task.id,
              isDirty: false,
              touchedFields: {},
              fieldErrors: {},
              isSubmitting: false
            }
          : { ...emptyForm }
      };
    }
    case "resetWorkspace":
      return {
        ...state,
        tasks: action.payload.tasks.map(cloneTask),
        logs: prependLog(action.payload.logs, {
          type: "reset",
          message: copy.toast.resetSuccess,
          taskTitle: "Orion AI Launch",
          timestamp: currentIso()
        }),
        selectedTaskId: null,
        form: { ...emptyForm },
        confirmDialog: null,
        pendingTaskId: null,
        toast: { type: "success", message: copy.toast.resetSuccess },
        errorMessage: null
      };
    case "dismissToast":
      return { ...state, toast: null };
    case "showToast":
      return { ...state, toast: action.payload };
    case "openConfirm":
      return { ...state, confirmDialog: action.payload };
    case "closeConfirm":
      return { ...state, confirmDialog: null, pendingTaskId: null };
    case "setPendingTask":
      return { ...state, pendingTaskId: action.payload };
    case "appendLog":
      return { ...state, logs: [action.payload, ...state.logs] };
    case "clearSelection":
      return { ...state, selectedTaskId: null, form: { ...emptyForm } };
    default:
      return state;
  }
}

export function resetWorkspace(theme: AppState["theme"]): WorkspacePayload {
  return createDefaultWorkspace(theme);
}

export { CURRENT_DATE };
