import type { AppState, Action, Task, WorkspacePayload } from "./types";
import { members, initialTasks, initialLogs } from "./data";
import { normalizeTaskDraft, validateTaskDraft } from "./validation";

function generateId(prefix: string, existing: { id: string }[]): string {
  const maxNum = existing.reduce((max, item) => {
    const match = item.id.match(new RegExp(`^${prefix}(\\d+)$`));
    if (match) {
      const num = parseInt(match[1], 10);
      return Math.max(max, num);
    }
    return max;
  }, 0);
  return `${prefix}${maxNum + 1}`;
}

export const initialFormState = {
  draftTask: null,
  originalTaskId: null,
  isDirty: false,
  touchedFields: {} as Partial<Record<string, boolean>>,
  fieldErrors: {} as Partial<Record<string, string>>,
  isSubmitting: false,
};

export const defaultFilters = {
  query: "",
  status: "all" as const,
  priority: "all" as const,
  assigneeId: "all" as const,
  riskLevel: "all" as const,
  tag: "all" as const,
};

export function createInitialState(): AppState {
  return {
    tasks: initialTasks,
    logs: initialLogs,
    members,
    filters: { ...defaultFilters },
    sortKey: "createdDesc",
    selectedTaskId: null,
    theme: "light",
    form: { ...initialFormState },
    loadStatus: "idle" as const,
    saveStatus: "idle" as const,
    importStatus: "idle" as const,
    errorMessage: null,
    toast: null,
    confirmDialog: null,
  };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "loadStart":
      return { ...state, loadStatus: "loading", errorMessage: null };
    case "loadSuccess":
      return {
        ...state,
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        theme: action.payload.theme,
        loadStatus: "success",
        errorMessage: null,
      };
    case "loadError":
      return {
        ...state,
        loadStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload },
      };
    case "saveStart":
      return { ...state, saveStatus: "loading" };
    case "saveSuccess":
      return {
        ...state,
        saveStatus: "success",
        toast: { type: "success", message: `Saved at ${action.payload.savedAt}` },
        logs: [
          {
            id: generateId("l", state.logs),
            type: "save",
            message: "Workspace saved",
            timestamp: action.payload.savedAt,
          },
          ...state.logs,
        ],
      };
    case "saveError":
      return {
        ...state,
        saveStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload },
      };
    case "importStart":
      return { ...state, importStatus: "loading" };
    case "importSuccess":
      return {
        ...state,
        tasks: action.payload.tasks,
        logs: [
          {
            id: generateId("l", state.logs),
            type: "import",
            message: "Workspace imported from JSON",
            timestamp: new Date().toISOString(),
          },
          ...action.payload.logs,
        ],
        importStatus: "success",
        selectedTaskId: null,
        form: { ...initialFormState },
        toast: { type: "success", message: "Workspace imported successfully" },
      };
    case "importError":
      return {
        ...state,
        importStatus: "error",
        errorMessage: action.payload,
        toast: { type: "error", message: action.payload },
      };
    case "setTheme":
      return { ...state, theme: action.payload };
    case "setFilters":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };
    case "clearFilters":
      return { ...state, filters: { ...defaultFilters } };
    case "setSortKey":
      return { ...state, sortKey: action.payload };
    case "createTask": {
      const newTaskId = generateId("t", state.tasks);
      const now = new Date().toISOString();
      const newTask: Task = {
        id: newTaskId,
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
      const newLog = {
        id: generateId("l", state.logs),
        type: "create" as const,
        message: `Created task "${newTask.title}"`,
        taskTitle: newTask.title,
        timestamp: now,
      };
      return {
        ...state,
        tasks: [...state.tasks, newTask],
        logs: [newLog, ...state.logs],
        selectedTaskId: newTaskId,
        form: {
          draftTask: { ...newTask },
          originalTaskId: newTaskId,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        toast: { type: "success", message: "Task created" },
      };
    }
    case "deleteTask": {
      const { id } = action.payload;
      const taskToDelete = state.tasks.find((t) => t.id === id);
      const now = new Date().toISOString();
      const newLog = {
        id: generateId("l", state.logs),
        type: "delete" as const,
        message: `Deleted task "${taskToDelete?.title ?? id}"`,
        taskTitle: taskToDelete?.title,
        timestamp: now,
      };
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== id),
        logs: [newLog, ...state.logs],
        selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
        form:
          state.selectedTaskId === id
            ? { ...initialFormState }
            : state.form,
        toast: { type: "info", message: `Task deleted` },
      };
    }
    case "selectTask": {
      const { id } = action.payload;
      if (id === state.form.originalTaskId) return state;
      const task = state.tasks.find((t) => t.id === id);
      if (!task) return state;
      return {
        ...state,
        selectedTaskId: id,
        form: {
          draftTask: { ...task },
          originalTaskId: id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }
    case "editDraftField": {
      if (!state.form.draftTask) return state;
      const { field, value } = action.payload;
      let processedValue: unknown = value;
      if (field === "tags" && typeof value === "string") {
        processedValue = (value as string)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
      }
      const updatedTask = { ...state.form.draftTask, [field]: processedValue };
      return {
        ...state,
        form: {
          ...state.form,
          draftTask: updatedTask,
          isDirty: true,
        },
      };
    }
    case "touchDraftField": {
      if (!state.form.draftTask) return state;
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
        form: {
          ...state.form,
          isSubmitting: true,
        },
      };
    case "submitDraftSuccess":
      if (!state.form.draftTask || !state.form.originalTaskId) return state;
      const saved = action.payload;
      const now = new Date().toISOString();
      const statusChanged =
        state.tasks.find((t) => t.id === saved.id)?.status !== saved.status;
      const logEntries: Array<{
        id: string;
        type: "update" | "status";
        message: string;
        taskTitle?: string;
        timestamp: string;
      }> = [
        {
          id: generateId("l", state.logs),
          type: "update",
          message: `Updated task "${saved.title}"`,
          taskTitle: saved.title,
          timestamp: now,
        },
      ];
      if (statusChanged) {
        logEntries.push({
          id: generateId("l", state.logs),
          type: "status" as const,
          message: `Moved "${saved.title}" to ${saved.status}`,
          taskTitle: saved.title,
          timestamp: now,
        });
      }
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === saved.id ? saved : t)),
        logs: [...logEntries, ...state.logs],
        form: {
          ...state.form,
          draftTask: { ...saved },
          originalTaskId: saved.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        toast: { type: "success", message: "Task saved" },
      };
    case "submitDraftError":
      return {
        ...state,
        form: {
          ...state.form,
          isSubmitting: false,
        },
        toast: { type: "error", message: action.payload },
      };
    case "cancelDraft": {
      const originalTask = state.form.originalTaskId
        ? state.tasks.find((t) => t.id === state.form.originalTaskId)
        : null;
      if (!originalTask) {
        return {
          ...state,
          selectedTaskId: null,
          form: { ...initialFormState },
        };
      }
      return {
        ...state,
        form: {
          draftTask: { ...originalTask },
          originalTaskId: originalTask.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }
    case "resetDraft":
      return {
        ...state,
        selectedTaskId: null,
        form: { ...initialFormState },
        toast: { type: "info", message: "Form reset" },
      };
    case "dismissToast":
      return { ...state, toast: null };
    case "showToast":
      return { ...state, toast: action.payload };
    case "showConfirmDialog":
      return { ...state, confirmDialog: action.payload };
    case "dismissConfirmDialog":
      return { ...state, confirmDialog: null };
    default:
      return state;
  }
}
