import { AppState, Action, Task } from "./types";

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "loadStart":
      return { ...state, loadStatus: "loading", errorMessage: null };
    case "loadSuccess":
      return {
        ...state,
        loadStatus: "success",
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        theme: action.payload.theme
      };
    case "loadError":
      return { ...state, loadStatus: "error", errorMessage: action.payload };

    case "saveStart":
      return { ...state, saveStatus: "loading" };
    case "saveSuccess":
      return {
        ...state,
        saveStatus: "success",
        logs: [
          ...state.logs,
          {
            id: `l${Date.now()}`,
            type: "save",
            message: "Workspace saved successfully",
            timestamp: action.payload.savedAt
          }
        ]
      };
    case "saveError":
      return { ...state, saveStatus: "error", errorMessage: action.payload };

    case "importStart":
      return { ...state, importStatus: "loading" };
    case "importSuccess":
      return {
        ...state,
        importStatus: "success",
        tasks: action.payload.tasks,
        logs: [
          ...action.payload.logs,
          {
            id: `l${Date.now()}`,
            type: "import",
            message: "Data imported successfully",
            timestamp: new Date().toISOString()
          }
        ],
        theme: action.payload.theme,
        selectedTaskId: null,
        form: { ...state.form, draftTask: null, isDirty: false }
      };
    case "importError":
      return { ...state, importStatus: "error", errorMessage: action.payload };

    case "setTheme":
      return { ...state, theme: action.payload };

    case "setFilters":
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case "clearFilters":
      return {
        ...state,
        filters: { query: "", status: "all", priority: "all", assigneeId: "all", riskLevel: "all", tag: "all" }
      };

    case "setSortKey":
      return { ...state, sortKey: action.payload };

    case "createTask": {
      // Generate ID deterministically for new tasks, finding max t-number
      const nextId = `t${Math.max(0, ...state.tasks.map(t => parseInt(t.id.replace('t', '')) || 0)) + 1}`;
      const newTask: Task = {
        id: nextId,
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
        updatedAt: new Date().toISOString()
      };
      return {
        ...state,
        tasks: [...state.tasks, newTask],
        selectedTaskId: nextId,
        form: {
          draftTask: { ...newTask },
          originalTaskId: nextId,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false
        },
        logs: [
          ...state.logs,
          {
            id: `l${Date.now()}`,
            type: "create",
            message: "Created new task",
            taskTitle: newTask.title,
            timestamp: new Date().toISOString()
          }
        ]
      };
    }

    case "deleteTask": {
      const taskToDelete = state.tasks.find(t => t.id === action.payload.id);
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload.id),
        selectedTaskId: state.selectedTaskId === action.payload.id ? null : state.selectedTaskId,
        form: state.selectedTaskId === action.payload.id
          ? { draftTask: null, originalTaskId: null, isDirty: false, touchedFields: {}, fieldErrors: {}, isSubmitting: false }
          : state.form,
        logs: [
          ...state.logs,
          {
            id: `l${Date.now()}`,
            type: "delete",
            message: "Deleted task",
            taskTitle: taskToDelete?.title,
            timestamp: new Date().toISOString()
          }
        ]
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
          originalTaskId: action.payload.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false
        }
      };
    }

    case "editDraftField": {
      if (!state.form.draftTask) return state;
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: {
            ...state.form.draftTask,
            [action.payload.field]: action.payload.value
          },
          isDirty: true
        }
      };
    }

    case "touchDraftField": {
      return {
        ...state,
        form: {
          ...state.form,
          touchedFields: { ...state.form.touchedFields, [action.payload.field]: true }
        }
      };
    }

    case "validateDraft": {
      // Just an action to explicitly trigger validation if needed, handled in UI before dispatching error
      return state;
    }

    case "submitDraftStart":
      return { ...state, form: { ...state.form, isSubmitting: true } };

    case "submitDraftSuccess": {
      const updatedTask = action.payload;
      const isStatusChange = state.tasks.find(t => t.id === updatedTask.id)?.status !== updatedTask.status;
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === updatedTask.id ? updatedTask : t)),
        form: {
          ...state.form,
          draftTask: { ...updatedTask },
          isDirty: false,
          isSubmitting: false,
          touchedFields: {},
          fieldErrors: {}
        },
        logs: [
          ...state.logs,
          {
            id: `l${Date.now()}`,
            type: isStatusChange ? "status" : "update",
            message: isStatusChange ? `Moved task to ${updatedTask.status}` : "Updated task details",
            taskTitle: updatedTask.title,
            timestamp: new Date().toISOString()
          }
        ]
      };
    }

    case "submitDraftError":
      return {
        ...state,
        form: {
          ...state.form,
          isSubmitting: false,
          // Could set form-level error here if needed
        }
      };

    case "cancelDraft": {
      const originalTask = state.tasks.find(t => t.id === state.form.originalTaskId);
      if (!originalTask) return state;
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: { ...originalTask },
          isDirty: false,
          touchedFields: {},
          fieldErrors: {}
        }
      };
    }

    case "resetDraft": {
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: null,
          originalTaskId: null,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {}
        },
        selectedTaskId: null
      }
    }

    case "showToast":
      return { ...state, toast: action.payload };
    case "hideToast":
      return { ...state, toast: null };

    case "showConfirmDialog":
      return { ...state, confirmDialog: action.payload };
    case "hideConfirmDialog":
      return { ...state, confirmDialog: null };

    default:
      return state;
  }
}
