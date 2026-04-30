import { AppState, Action, Task } from "./types";
import { members } from "./data";
import { validateTaskDraft, normalizeTaskDraft } from "./validation";
import { saveTheme } from "./storage";

function generateTaskId(tasks: Task[]): string {
  const nums = tasks
    .map((t) => parseInt(t.id.slice(1), 10))
    .filter((n) => !isNaN(n));
  const max = nums.length > 0 ? Math.max(...nums) : 0;
  return `t${max + 1}`;
}

function createDefaultTask(tasks: Task[]): Task {
  return {
    id: generateTaskId(tasks),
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

const defaultFormState: AppState["form"] = {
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
  sortKey: "dueDateAsc",
  selectedTaskId: null,
  theme: "light",
  form: defaultFormState,
  loadStatus: "idle",
  saveStatus: "idle",
  importStatus: "idle",
  errorMessage: null,
  toast: null,
  confirmDialog: null,
};

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "loadStart":
      return { ...state, loadStatus: "loading", errorMessage: null };

    case "loadSuccess": {
      const payload = action.payload;
      return {
        ...state,
        tasks: payload.tasks,
        logs: payload.logs,
        theme: payload.theme,
        loadStatus: "success",
        errorMessage: null,
      };
    }

    case "loadError":
      return {
        ...state,
        loadStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload },
      };

    case "saveStart":
      return { ...state, saveStatus: "loading", errorMessage: null };

    case "saveSuccess":
      return {
        ...state,
        saveStatus: "success",
        toast: { type: "success", message: "Workspace saved successfully" },
      };

    case "saveError":
      return {
        ...state,
        saveStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload },
      };

    case "importStart":
      return { ...state, importStatus: "loading", errorMessage: null };

    case "importSuccess": {
      const payload = action.payload;
      return {
        ...state,
        tasks: payload.tasks,
        logs: payload.logs,
        theme: payload.theme,
        importStatus: "success",
        selectedTaskId: null,
        form: defaultFormState,
        toast: { type: "success", message: "Workspace imported successfully" },
      };
    }

    case "importError":
      return {
        ...state,
        importStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload },
      };

    case "setTheme": {
      const theme = action.payload;
      saveTheme(theme);
      return { ...state, theme };
    }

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
      const newTask = createDefaultTask(state.tasks);
      return {
        ...state,
        tasks: [...state.tasks, newTask],
        selectedTaskId: newTask.id,
        form: {
          draftTask: { ...newTask },
          originalTaskId: newTask.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }

    case "deleteTask": {
      const id = action.payload.id;
      const nextTasks = state.tasks.filter((t) => t.id !== id);
      const nextSelected = state.selectedTaskId === id ? null : state.selectedTaskId;
      const nextForm = state.selectedTaskId === id ? defaultFormState : state.form;
      return {
        ...state,
        tasks: nextTasks,
        selectedTaskId: nextSelected,
        form: nextForm,
      };
    }

    case "selectTask": {
      const task = state.tasks.find((t) => t.id === action.payload.id);
      if (!task) return state;
      return {
        ...state,
        selectedTaskId: task.id,
        form: {
          draftTask: { ...task },
          originalTaskId: task.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }

    case "editDraftField": {
      if (!state.form.draftTask) return state;
      const draft = { ...state.form.draftTask, [action.payload.field]: action.payload.value };
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: draft,
          isDirty: true,
        },
      };
    }

    case "touchDraftField": {
      return {
        ...state,
        form: {
          ...state.form,
          touchedFields: { ...state.form.touchedFields, [action.payload.field]: true },
        },
      };
    }

    case "validateDraft": {
      if (!state.form.draftTask) return state;
      const errors = validateTaskDraft(state.form.draftTask, state.members);
      return { ...state, form: { ...state.form, fieldErrors: errors } };
    }

    case "submitDraftStart": {
      if (!state.form.draftTask) return state;
      const normalized = normalizeTaskDraft(state.form.draftTask);
      const errors = validateTaskDraft(normalized, state.members);
      if (Object.keys(errors).length > 0) {
        return {
          ...state,
          form: {
            ...state.form,
            draftTask: normalized,
            fieldErrors: errors,
            isSubmitting: false,
            touchedFields: Object.fromEntries(
              Object.keys(errors).map((k) => [k, true])
            ) as AppState["form"]["touchedFields"],
          },
          toast: { type: "error", message: "Please fix form errors" },
        };
      }
      return {
        ...state,
        form: { ...state.form, draftTask: normalized, isSubmitting: true, fieldErrors: {} },
      };
    }

    case "submitDraftSuccess": {
      const updatedTask = {
        ...action.payload,
        updatedAt: new Date().toISOString(),
      };
      const nextTasks = state.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
      return {
        ...state,
        tasks: nextTasks,
        form: {
          draftTask: { ...updatedTask },
          originalTaskId: updatedTask.id,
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
        return { ...state, selectedTaskId: null, form: defaultFormState };
      }
      const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
      return {
        ...state,
        form: original
          ? {
              draftTask: { ...original },
              originalTaskId: original.id,
              isDirty: false,
              touchedFields: {},
              fieldErrors: {},
              isSubmitting: false,
            }
          : defaultFormState,
      };
    }

    case "resetDraft": {
      if (!state.form.originalTaskId) return { ...state, form: defaultFormState };
      const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
      return {
        ...state,
        form: original
          ? {
              draftTask: { ...original },
              originalTaskId: original.id,
              isDirty: false,
              touchedFields: {},
              fieldErrors: {},
              isSubmitting: false,
            }
          : defaultFormState,
      };
    }

    case "showToast":
      return { ...state, toast: action.payload };

    case "hideToast":
      return { ...state, toast: null };

    case "showConfirmDialog":
      return { ...state, confirmDialog: action.payload };

    case "hideConfirmDialog":
      return { ...state, confirmDialog: null };

    case "addLog":
      return { ...state, logs: [action.payload, ...state.logs] };

    case "dismissError":
      return { ...state, errorMessage: null };

    default:
      return state;
  }
}
