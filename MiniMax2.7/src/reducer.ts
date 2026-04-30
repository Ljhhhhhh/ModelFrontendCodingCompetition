import { AppState, Action, Task, FormState } from "./types";
import { members, initialTasks, initialLogs, DEFAULT_NEW_TASK_DEFAULTS } from "./data";

function getNextTaskId(tasks: Task[]): string {
  const existingIds = tasks.map(t => {
    const match = t.id.match(/^t(\d+)$/);
    return match ? parseInt(match[1], 10) : 0;
  });
  const maxId = Math.max(0, ...existingIds);
  return `t${maxId + 1}`;
}

function createInitialFormState(): FormState {
  return {
    draftTask: null,
    originalTaskId: null,
    isDirty: false,
    touchedFields: {},
    fieldErrors: {},
    isSubmitting: false
  };
}

function generateLogId(): string {
  return `l${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "loadStart":
      return {
        ...state,
        loadStatus: "loading",
        errorMessage: null
      };

    case "loadSuccess":
      return {
        ...state,
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        theme: action.payload.theme,
        loadStatus: "success",
        errorMessage: null,
        selectedTaskId: null,
        form: createInitialFormState()
      };

    case "loadError":
      return {
        ...state,
        loadStatus: "error",
        errorMessage: action.payload,
        tasks: initialTasks,
        logs: initialLogs
      };

    case "saveStart":
      return {
        ...state,
        saveStatus: "loading"
      };

    case "saveSuccess":
      return {
        ...state,
        saveStatus: "success",
        toast: { type: "success", message: "Workspace saved successfully" }
      };

    case "saveError":
      return {
        ...state,
        saveStatus: "error",
        toast: { type: "error", message: "Failed to save workspace" }
      };

    case "importStart":
      return {
        ...state,
        importStatus: "loading"
      };

    case "importSuccess":
      return {
        ...state,
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        theme: action.payload.theme,
        importStatus: "success",
        selectedTaskId: null,
        form: createInitialFormState(),
        toast: { type: "success", message: "Workspace imported successfully" }
      };

    case "importError":
      return {
        ...state,
        importStatus: "error",
        toast: { type: "error", message: "Failed to import workspace" }
      };

    case "setTheme":
      return {
        ...state,
        theme: action.payload
      };

    case "setFilters":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      };

    case "clearFilters":
      return {
        ...state,
        filters: {
          query: "",
          status: "all",
          priority: "all",
          assigneeId: "all",
          riskLevel: "all",
          tag: "all"
        }
      };

    case "setSortKey":
      return {
        ...state,
        sortKey: action.payload
      };

    case "createTask": {
      const newId = getNextTaskId(state.tasks);
      const now = new Date().toISOString();
      const newTask: Task = {
        ...DEFAULT_NEW_TASK_DEFAULTS,
        id: newId,
        createdAt: now,
        updatedAt: now
      };
      const log: AppState["logs"][number] = {
        id: generateLogId(),
        type: "create",
        message: `Created new task`,
        taskTitle: newTask.title,
        timestamp: now
      };
      return {
        ...state,
        tasks: [...state.tasks, newTask],
        logs: [log, ...state.logs],
        selectedTaskId: newId,
        form: {
          draftTask: { ...newTask },
          originalTaskId: null,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false
        }
      };
    }

    case "deleteTask": {
      const task = state.tasks.find(t => t.id === action.payload.id);
      const now = new Date().toISOString();
      const log: AppState["logs"][number] = {
        id: generateLogId(),
        type: "delete",
        message: `Deleted task`,
        taskTitle: task?.title,
        timestamp: now
      };
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload.id),
        logs: [log, ...state.logs],
        selectedTaskId: state.selectedTaskId === action.payload.id ? null : state.selectedTaskId,
        form: state.form.originalTaskId === action.payload.id || state.selectedTaskId === action.payload.id
          ? createInitialFormState()
          : state.form,
        toast: { type: "success", message: "Task deleted successfully" }
      };
    }

    case "selectTask": {
      const task = state.tasks.find(t => t.id === action.payload.id);
      if (!task) return state;
      return {
        ...state,
        selectedTaskId: action.payload.id,
        form: {
          draftTask: { ...task },
          originalTaskId: task.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false
        }
      };
    }

    case "deselectTask":
      return {
        ...state,
        selectedTaskId: null,
        form: createInitialFormState()
      };

    case "editDraftField": {
      if (!state.form.draftTask) return state;
      const field = action.payload.field;
      const value = action.payload.value;
      const updatedDraft = {
        ...state.form.draftTask,
        [field]: value
      };
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: updatedDraft as Task,
          isDirty: true
        }
      };
    }

    case "touchDraftField":
      return {
        ...state,
        form: {
          ...state.form,
          touchedFields: {
            ...state.form.touchedFields,
            [action.payload.field]: true
          }
        }
      };

    case "validateDraft":
      return state;

    case "submitDraftStart":
      return {
        ...state,
        form: {
          ...state.form,
          isSubmitting: true
        }
      };

    case "submitDraftSuccess": {
      const now = new Date().toISOString();
      const updatedTask = { ...action.payload, updatedAt: now };
      const taskIndex = state.tasks.findIndex(t => t.id === updatedTask.id);
      const tasks = [...state.tasks];
      if (taskIndex >= 0) {
        tasks[taskIndex] = updatedTask;
      }
      const log: AppState["logs"][number] = {
        id: generateLogId(),
        type: updatedTask.status !== state.tasks.find(t => t.id === updatedTask.id)?.status ? "status" : "update",
        message: `Updated task`,
        taskTitle: updatedTask.title,
        timestamp: now
      };
      return {
        ...state,
        tasks,
        logs: [log, ...state.logs],
        form: {
          ...state.form,
          draftTask: updatedTask,
          originalTaskId: updatedTask.id,
          isDirty: false,
          isSubmitting: false,
          fieldErrors: {}
        },
        toast: { type: "success", message: "Task updated successfully" }
      };
    }

    case "submitDraftError":
      return {
        ...state,
        form: {
          ...state.form,
          isSubmitting: false,
          fieldErrors: { title: action.payload }
        },
        toast: { type: "error", message: "Failed to update task" }
      };

    case "cancelDraft": {
      const originalTask = state.form.originalTaskId
        ? state.tasks.find(t => t.id === state.form.originalTaskId)
        : null;
      return {
        ...state,
        selectedTaskId: originalTask?.id ?? null,
        form: originalTask
          ? {
              draftTask: { ...originalTask },
              originalTaskId: originalTask.id,
              isDirty: false,
              touchedFields: {},
              fieldErrors: {},
              isSubmitting: false
            }
          : createInitialFormState()
      };
    }

    case "resetDraft":
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: state.form.originalTaskId
            ? state.tasks.find(t => t.id === state.form.originalTaskId) ?? null
            : null,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {}
        }
      };

    case "dismissToast":
      return {
        ...state,
        toast: null
      };

    case "showConfirmDialog":
      return {
        ...state,
        confirmDialog: action.payload
      };

    case "dismissConfirmDialog":
      return {
        ...state,
        confirmDialog: null
      };

    case "confirmAction":
      return state;

    default:
      return state;
  }
}

export function createInitialState(): AppState {
  return {
    tasks: initialTasks,
    logs: initialLogs,
    members,
    filters: {
      query: "",
      status: "all",
      priority: "all",
      assigneeId: "all",
      riskLevel: "all",
      tag: "all"
    },
    sortKey: "dueDateAsc",
    selectedTaskId: null,
    theme: "light",
    form: createInitialFormState(),
    loadStatus: "idle",
    saveStatus: "idle",
    importStatus: "idle",
    errorMessage: null,
    toast: null,
    confirmDialog: null
  };
}