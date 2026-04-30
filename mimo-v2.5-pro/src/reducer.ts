import type { AppState, Action, Task, FormState } from "./types";
import { members, initialTasks, initialLogs } from "./data";
import { validateTaskDraft, normalizeTaskDraft } from "./validation";

const emptyForm: FormState = {
  draftTask: null,
  originalTaskId: null,
  isDirty: false,
  touchedFields: {},
  fieldErrors: {},
  isSubmitting: false,
};

export const initialState: AppState = {
  tasks: [],
  logs: [],
  members,
  filters: {
    query: "",
    status: "all",
    priority: "all",
    assigneeId: "all",
    riskLevel: "all",
    tag: "all",
  },
  sortKey: "createdDesc",
  selectedTaskId: null,
  theme: "light",
  form: { ...emptyForm },
  loadStatus: "idle",
  saveStatus: "idle",
  importStatus: "idle",
  errorMessage: null,
  toast: null,
  confirmDialog: null,
};

let taskCounter = 10;

function nextTaskId(): string {
  taskCounter++;
  return `t${taskCounter}`;
}

function generateLogId(): string {
  return `l${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "loadStart":
      return { ...state, loadStatus: "loading", errorMessage: null };

    case "loadSuccess": {
      const maxId = action.payload.tasks.reduce((max, t) => {
        const num = parseInt(t.id.replace("t", ""), 10);
        return isNaN(num) ? max : Math.max(max, num);
      }, 0);
      taskCounter = maxId;
      return {
        ...state,
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        theme: action.payload.theme,
        loadStatus: "success",
        errorMessage: null,
      };
    }

    case "loadError":
      return {
        ...state,
        loadStatus: "error",
        errorMessage: action.payload,
      };

    case "saveStart":
      return { ...state, saveStatus: "loading" };

    case "saveSuccess":
      return { ...state, saveStatus: "success", toast: { type: "success", message: "Workspace saved successfully" } };

    case "saveError":
      return { ...state, saveStatus: "error", errorMessage: action.payload };

    case "importStart":
      return { ...state, importStatus: "loading" };

    case "importSuccess": {
      const maxId = action.payload.tasks.reduce((max, t) => {
        const num = parseInt(t.id.replace("t", ""), 10);
        return isNaN(num) ? max : Math.max(max, num);
      }, 0);
      taskCounter = maxId;
      return {
        ...state,
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        importStatus: "success",
        selectedTaskId: null,
        form: { ...emptyForm },
        toast: { type: "success", message: "Workspace imported successfully" },
      };
    }

    case "importError":
      return { ...state, importStatus: "error", errorMessage: action.payload };

    case "setTheme":
      return { ...state, theme: action.payload };

    case "setFilters":
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case "clearFilters":
      return {
        ...state,
        filters: {
          query: "",
          status: "all",
          priority: "all",
          assigneeId: "all",
          riskLevel: "all",
          tag: "all",
        },
      };

    case "setSortKey":
      return { ...state, sortKey: action.payload };

    case "createTask": {
      const newId = nextTaskId();
      const now = new Date().toISOString();
      const newTask: Task = {
        id: newId,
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
        updatedAt: now,
      };
      const log = {
        id: generateLogId(),
        type: "create" as const,
        message: `Created task "${newTask.title}"`,
        taskTitle: newTask.title,
        timestamp: now,
      };
      return {
        ...state,
        tasks: [...state.tasks, newTask],
        logs: [log, ...state.logs],
        selectedTaskId: newId,
        form: {
          draftTask: { ...newTask },
          originalTaskId: newId,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        toast: { type: "success", message: "New task created" },
      };
    }

    case "deleteTask": {
      const task = state.tasks.find((t) => t.id === action.payload.id);
      const now = new Date().toISOString();
      const log = {
        id: generateLogId(),
        type: "delete" as const,
        message: `Deleted task "${task?.title || action.payload.id}"`,
        taskTitle: task?.title,
        timestamp: now,
      };
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload.id),
        logs: [log, ...state.logs],
        selectedTaskId:
          state.selectedTaskId === action.payload.id ? null : state.selectedTaskId,
        form:
          state.selectedTaskId === action.payload.id
            ? { ...emptyForm }
            : state.form,
        toast: { type: "success", message: "Task deleted" },
      };
    }

    case "selectTask": {
      const task = state.tasks.find((t) => t.id === action.payload.id);
      if (!task) return state;
      return {
        ...state,
        selectedTaskId: action.payload.id,
        form: {
          draftTask: { ...task },
          originalTaskId: action.payload.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }

    case "editDraftField": {
      if (!state.form.draftTask) return state;
      const updatedDraft = {
        ...state.form.draftTask,
        [action.payload.field]: action.payload.value,
      };
      const errors = validateTaskDraft(updatedDraft, state.members);
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: updatedDraft,
          isDirty: true,
          fieldErrors: {
            ...state.form.fieldErrors,
            [action.payload.field]: errors[action.payload.field] || undefined,
          },
        },
      };
    }

    case "touchDraftField": {
      if (!state.form.draftTask) return state;
      const errors = validateTaskDraft(state.form.draftTask, state.members);
      return {
        ...state,
        form: {
          ...state.form,
          touchedFields: {
            ...state.form.touchedFields,
            [action.payload.field]: true,
          },
          fieldErrors: {
            ...state.form.fieldErrors,
            [action.payload.field]: errors[action.payload.field] || undefined,
          },
        },
      };
    }

    case "validateDraft": {
      if (!state.form.draftTask) return state;
      const errors = validateTaskDraft(state.form.draftTask, state.members);
      return {
        ...state,
        form: {
          ...state.form,
          fieldErrors: errors,
        },
      };
    }

    case "submitDraftStart":
      return {
        ...state,
        form: { ...state.form, isSubmitting: true },
      };

    case "submitDraftSuccess": {
      const updated = action.payload;
      const oldTask = state.tasks.find((t) => t.id === updated.id);
      const now = new Date().toISOString();
      const logType = oldTask && oldTask.status !== updated.status ? "status" : "update";
      const log = {
        id: generateLogId(),
        type: logType as "update" | "status",
        message:
          logType === "status"
            ? `Changed "${updated.title}" status to ${updated.status}`
            : `Updated task "${updated.title}"`,
        taskTitle: updated.title,
        timestamp: now,
      };
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === updated.id ? updated : t)),
        logs: [log, ...state.logs],
        form: {
          ...emptyForm,
          draftTask: { ...updated },
          originalTaskId: updated.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        toast: { type: "success", message: "Task updated" },
      };
    }

    case "submitDraftError":
      return {
        ...state,
        form: { ...state.form, isSubmitting: false },
        toast: { type: "error", message: action.payload },
      };

    case "cancelDraft": {
      if (!state.form.originalTaskId) {
        return { ...state, form: { ...emptyForm }, selectedTaskId: null };
      }
      const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
      if (!original) {
        return { ...state, form: { ...emptyForm }, selectedTaskId: null };
      }
      return {
        ...state,
        form: {
          draftTask: { ...original },
          originalTaskId: original.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }

    case "resetDraft": {
      if (!state.form.originalTaskId) return state;
      const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
      if (!original) return state;
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: { ...original },
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
        },
      };
    }

    case "dismissToast":
      return { ...state, toast: null };

    case "showConfirm":
      return { ...state, confirmDialog: action.payload };

    case "showToast":
      return { ...state, toast: action.payload };

    case "dismissConfirm":
      return { ...state, confirmDialog: null };

    case "confirmAction":
      return { ...state, confirmDialog: null };

    default:
      return state;
  }
}
