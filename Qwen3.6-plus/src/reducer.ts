import { AppState, Action, Task, TaskFormField, ActivityLog } from "./types";
import { initialTasks, initialLogs, members } from "./data";

function generateTaskId(tasks: Task[]): string {
  const maxNum = tasks.reduce((max, t) => {
    const num = parseInt(t.id.replace("t", ""), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `t${maxNum + 1}`;
}

function generateLogId(logs: ActivityLog[]): string {
  const maxNum = logs.reduce((max, l) => {
    const num = parseInt(l.id.replace("l", ""), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `l${maxNum + 1}`;
}

function addLog(logs: ActivityLog[], type: ActivityLog["type"], message: string, taskTitle?: string): ActivityLog[] {
  return [
    ...logs,
    {
      id: generateLogId(logs),
      type,
      message,
      taskTitle,
      timestamp: new Date().toISOString(),
    },
  ];
}

export const initialState: AppState = {
  tasks: initialTasks,
  logs: initialLogs,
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
  form: {
    draftTask: null,
    originalTaskId: null,
    isDirty: false,
    touchedFields: {},
    fieldErrors: {},
    isSubmitting: false,
  },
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
      const { tasks, logs, theme } = action.payload;
      return {
        ...state,
        tasks,
        logs,
        theme,
        loadStatus: "success",
        errorMessage: null,
        selectedTaskId: null,
        form: initialState.form,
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
      return {
        ...state,
        saveStatus: "success",
        logs: addLog(state.logs, "save", "Workspace saved"),
      };

    case "saveError":
      return {
        ...state,
        saveStatus: "error",
        errorMessage: action.payload,
      };

    case "importStart":
      return { ...state, importStatus: "loading" };

    case "importSuccess": {
      const { tasks, logs: newLogs, theme } = action.payload;
      return {
        ...state,
        tasks,
        logs: addLog(newLogs, "import", "Workspace imported from JSON"),
        theme: state.theme,
        importStatus: "success",
        selectedTaskId: null,
        form: initialState.form,
        errorMessage: null,
      };
    }

    case "importError":
      return {
        ...state,
        importStatus: "error",
        errorMessage: action.payload,
      };

    case "setTheme":
      return { ...state, theme: action.payload };

    case "setFilters":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };

    case "clearFilters":
      return {
        ...state,
        filters: initialState.filters,
      };

    case "setSortKey":
      return { ...state, sortKey: action.payload };

    case "createTask": {
      const now = new Date().toISOString();
      const newTask: Task = {
        id: generateTaskId(state.tasks),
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
      return {
        ...state,
        tasks: [...state.tasks, newTask],
        selectedTaskId: newTask.id,
        form: {
          draftTask: newTask,
          originalTaskId: newTask.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        logs: addLog(state.logs, "create", "Created new task", newTask.title),
      };
    }

    case "deleteTask": {
      const id = action.payload.id;
      const task = state.tasks.find((t) => t.id === id);
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== id),
        selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
        form:
          state.form.originalTaskId === id
            ? initialState.form
            : state.form,
        logs: task
          ? addLog(state.logs, "delete", `Deleted task: ${task.title}`, task.title)
          : state.logs,
      };
    }

    case "selectTask": {
      const id = action.payload.id;
      const task = state.tasks.find((t) => t.id === id);
      if (!task) return state;
      return {
        ...state,
        selectedTaskId: id,
        form: {
          draftTask: { ...task, tags: [...task.tags] },
          originalTaskId: id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }

    case "editDraftField": {
      const { field, value } = action.payload;
      if (!state.form.draftTask) return state;

      let processedValue = value;
      if (field === "tags") {
        if (typeof value === "string") {
          processedValue = value
            .split(",")
            .map((t: string) => t.trim())
            .filter((t: string) => t.length > 0);
        } else if (Array.isArray(value)) {
          processedValue = value
            .map((t) => (typeof t === "string" ? t.trim() : String(t).trim()))
            .filter((t) => t.length > 0);
        }
      }

      if (field === "estimateHours" || field === "progress") {
        processedValue = typeof value === "string" ? parseFloat(value) || 0 : Number(value);
      }

      const updatedDraft = {
        ...state.form.draftTask,
        [field]: processedValue,
      };

      return {
        ...state,
        form: {
          ...state.form,
          draftTask: updatedDraft,
          isDirty: true,
        },
      };
    }

    case "touchDraftField": {
      return {
        ...state,
        form: {
          ...state.form,
          touchedFields: {
            ...state.form.touchedFields,
            [action.payload.field]: true,
          },
        },
      };
    }

    case "validateDraft": {
      if (!state.form.draftTask) return state;
      const errors: Partial<Record<TaskFormField, string>> = {};
      const draft = state.form.draftTask;

      if (!draft.title || draft.title.trim().length === 0) {
        errors.title = "Title is required";
      } else if (draft.title.length > 80) {
        errors.title = "Title must be 80 characters or less";
      }

      if (draft.description.length > 500) {
        errors.description = "Description must be 500 characters or less";
      }

      if (draft.progress < 0 || draft.progress > 100) {
        errors.progress = "Progress must be between 0 and 100";
      }

      if (draft.estimateHours < 0 || draft.estimateHours > 200) {
        errors.estimateHours = "Estimate hours must be between 0 and 200";
      }

      if (!state.members.some((m) => m.id === draft.assigneeId)) {
        errors.assigneeId = "Assignee must be a valid member";
      }

      if (draft.dueDate) {
        const d = new Date(draft.dueDate);
        if (isNaN(d.getTime())) {
          errors.dueDate = "Due date must be a valid date";
        }
      } else {
        errors.dueDate = "Due date must be a valid date";
      }

      const tags = Array.isArray(draft.tags) ? draft.tags : [];
      if (tags.length > 6) {
        errors.tags = "Maximum 6 tags allowed";
      } else {
        for (const tag of tags) {
          if (tag.length > 20) {
            errors.tags = "Each tag must be 20 characters or less";
            break;
          }
        }
      }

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
        form: {
          ...state.form,
          isSubmitting: true,
        },
      };

    case "submitDraftSuccess": {
      const updatedTask = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === updatedTask.id ? updatedTask : t
        ),
        form: {
          draftTask: { ...updatedTask, tags: [...updatedTask.tags] },
          originalTaskId: updatedTask.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        logs: addLog(state.logs, "update", `Updated task: ${updatedTask.title}`, updatedTask.title),
      };
    }

    case "submitDraftError":
      return {
        ...state,
        form: {
          ...state.form,
          isSubmitting: false,
        },
        errorMessage: action.payload,
      };

    case "cancelDraft": {
      if (state.form.originalTaskId) {
        const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
        if (original) {
          return {
            ...state,
            form: {
              draftTask: { ...original, tags: [...original.tags] },
              originalTaskId: original.id,
              isDirty: false,
              touchedFields: {},
              fieldErrors: {},
              isSubmitting: false,
            },
          };
        }
      }
      return {
        ...state,
        form: initialState.form,
      };
    }

    case "resetDraft":
      return {
        ...state,
        form: initialState.form,
      };

    case "confirmDiscard":
      return {
        ...state,
        confirmDialog: null,
        form: initialState.form,
        selectedTaskId: null,
      };

    case "cancelConfirm":
      return {
        ...state,
        confirmDialog: null,
      };

    case "showToast":
      return {
        ...state,
        toast: action.payload,
      };

    case "hideToast":
      return {
        ...state,
        toast: null,
      };

    case "showConfirmDialog":
      return {
        ...state,
        confirmDialog: action.payload,
      };

    case "updateTaskFromDraft": {
      const updatedTask = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === updatedTask.id ? updatedTask : t
        ),
        form: {
          draftTask: { ...updatedTask, tags: [...updatedTask.tags] },
          originalTaskId: updatedTask.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        logs: addLog(state.logs, "update", `Updated task: ${updatedTask.title}`, updatedTask.title),
      };
    }

    default:
      return state;
  }
}
