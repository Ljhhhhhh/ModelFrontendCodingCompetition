import { buildDefaultWorkspace, members as defaultMembers } from "./data";
import { normalizeTaskDraft, validateTaskDraft } from "./validation";
const DEFAULT_FILTERS = {
    query: "",
    status: "all",
    priority: "all",
    assigneeId: "all",
    riskLevel: "all",
    tag: "all"
};
export function buildInitialState() {
    const workspace = buildDefaultWorkspace();
    return {
        tasks: workspace.tasks,
        logs: workspace.logs,
        members: defaultMembers,
        filters: { ...DEFAULT_FILTERS },
        sortKey: "dueDateAsc",
        selectedTaskId: null,
        theme: workspace.theme,
        form: {
            draftTask: null,
            originalTaskId: null,
            isDirty: false,
            touchedFields: {},
            fieldErrors: {},
            isSubmitting: false
        },
        loadStatus: "idle",
        saveStatus: "idle",
        importStatus: "idle",
        errorMessage: null,
        toast: null,
        confirmDialog: null
    };
}
function nextTaskId(tasks) {
    let max = 0;
    for (const t of tasks) {
        const m = /^t(\d+)$/.exec(t.id);
        if (m) {
            const n = parseInt(m[1], 10);
            if (Number.isFinite(n) && n > max)
                max = n;
        }
    }
    return `t${max + 1}`;
}
let logCounter = 1000;
function nextLogId() {
    logCounter += 1;
    return `l${logCounter}`;
}
function buildDefaultDraft(tasks) {
    const id = nextTaskId(tasks);
    const now = new Date().toISOString();
    return {
        id,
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
function applyWorkspace(state, payload) {
    return {
        ...state,
        tasks: payload.tasks,
        logs: payload.logs,
        theme: payload.theme,
        selectedTaskId: null,
        form: {
            draftTask: null,
            originalTaskId: null,
            isDirty: false,
            touchedFields: {},
            fieldErrors: {},
            isSubmitting: false
        }
    };
}
function logEntry(type, message, taskTitle) {
    return {
        id: nextLogId(),
        type,
        message,
        taskTitle,
        timestamp: new Date().toISOString()
    };
}
export function reducer(state, action) {
    switch (action.type) {
        case "loadStart":
            return { ...state, loadStatus: "loading", errorMessage: null };
        case "loadSuccess":
            return {
                ...applyWorkspace(state, action.payload),
                loadStatus: "success",
                errorMessage: null
            };
        case "loadError":
            return { ...state, loadStatus: "error", errorMessage: action.payload };
        case "saveStart":
            return { ...state, saveStatus: "loading", errorMessage: null };
        case "saveSuccess":
            return {
                ...state,
                saveStatus: "success",
                logs: [
                    logEntry("save", `Workspace saved at ${action.payload.savedAt}`),
                    ...state.logs
                ]
            };
        case "saveError":
            return { ...state, saveStatus: "error", errorMessage: action.payload };
        case "importStart":
            return { ...state, importStatus: "loading", errorMessage: null };
        case "importSuccess":
            return {
                ...applyWorkspace(state, action.payload),
                importStatus: "success",
                logs: [
                    logEntry("import", `Imported workspace with ${action.payload.tasks.length} tasks`),
                    ...action.payload.logs
                ]
            };
        case "importError":
            return {
                ...state,
                importStatus: "error",
                errorMessage: action.payload,
                logs: [logEntry("error", `Import failed: ${action.payload}`), ...state.logs]
            };
        case "setTheme":
            return { ...state, theme: action.payload };
        case "setFilters":
            return {
                ...state,
                filters: { ...state.filters, ...action.payload }
            };
        case "clearFilters":
            return { ...state, filters: { ...DEFAULT_FILTERS } };
        case "setSortKey":
            return { ...state, sortKey: action.payload };
        case "createTask": {
            const draft = buildDefaultDraft(state.tasks);
            const newTask = { ...draft };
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
                    isSubmitting: false
                },
                logs: [logEntry("create", "Created new task", newTask.title), ...state.logs]
            };
        }
        case "deleteTask": {
            const target = state.tasks.find((t) => t.id === action.payload.id);
            const tasks = state.tasks.filter((t) => t.id !== action.payload.id);
            const wasSelected = state.selectedTaskId === action.payload.id;
            return {
                ...state,
                tasks,
                selectedTaskId: wasSelected ? null : state.selectedTaskId,
                form: wasSelected
                    ? {
                        draftTask: null,
                        originalTaskId: null,
                        isDirty: false,
                        touchedFields: {},
                        fieldErrors: {},
                        isSubmitting: false
                    }
                    : state.form,
                logs: [
                    logEntry("delete", `Deleted task ${target?.title ?? action.payload.id}`, target?.title),
                    ...state.logs
                ]
            };
        }
        case "selectTask": {
            const id = action.payload.id;
            if (id === null) {
                return {
                    ...state,
                    selectedTaskId: null,
                    form: {
                        draftTask: null,
                        originalTaskId: null,
                        isDirty: false,
                        touchedFields: {},
                        fieldErrors: {},
                        isSubmitting: false
                    }
                };
            }
            const task = state.tasks.find((t) => t.id === id);
            if (!task)
                return state;
            return {
                ...state,
                selectedTaskId: id,
                form: {
                    draftTask: { ...task, tags: [...task.tags] },
                    originalTaskId: id,
                    isDirty: false,
                    touchedFields: {},
                    fieldErrors: {},
                    isSubmitting: false
                }
            };
        }
        case "editDraftField": {
            if (!state.form.draftTask)
                return state;
            const { field, value } = action.payload;
            const draft = { ...state.form.draftTask };
            switch (field) {
                case "title":
                case "description":
                case "status":
                case "priority":
                case "assigneeId":
                case "dueDate":
                case "riskLevel":
                    draft[field] =
                        typeof value === "string" ? value : String(value ?? "");
                    break;
                case "estimateHours":
                case "progress": {
                    const num = typeof value === "number"
                        ? value
                        : typeof value === "string"
                            ? value.trim() === ""
                                ? Number.NaN
                                : Number(value)
                            : Number.NaN;
                    draft[field] = num;
                    break;
                }
                case "tags": {
                    if (Array.isArray(value)) {
                        draft.tags = value
                            .map((tag) => (typeof tag === "string" ? tag.trim() : ""))
                            .filter((tag) => tag.length > 0);
                    }
                    else if (typeof value === "string") {
                        draft.tags = value
                            .split(",")
                            .map((tag) => tag.trim())
                            .filter((tag) => tag.length > 0);
                    }
                    else {
                        draft.tags = [];
                    }
                    break;
                }
                default:
                    return state;
            }
            const isDirty = state.form.originalTaskId
                ? !shallowEqualTask(state.tasks.find((t) => t.id === state.form.originalTaskId) ?? null, draft)
                : true;
            return {
                ...state,
                form: {
                    ...state.form,
                    draftTask: draft,
                    isDirty,
                    fieldErrors: {
                        ...state.form.fieldErrors,
                        [field]: undefined
                    }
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
        case "validateDraft": {
            if (!state.form.draftTask)
                return state;
            const errors = validateTaskDraft(state.form.draftTask, state.members);
            return { ...state, form: { ...state.form, fieldErrors: errors } };
        }
        case "submitDraftStart":
            return { ...state, form: { ...state.form, isSubmitting: true } };
        case "submitDraftSuccess": {
            const updated = action.payload;
            const exists = state.tasks.some((t) => t.id === updated.id);
            const tasks = exists
                ? state.tasks.map((t) => (t.id === updated.id ? updated : t))
                : [...state.tasks, updated];
            const original = state.tasks.find((t) => t.id === updated.id);
            const wasStatusChange = original && original.status !== updated.status;
            return {
                ...state,
                tasks,
                form: {
                    ...state.form,
                    draftTask: { ...updated, tags: [...updated.tags] },
                    originalTaskId: updated.id,
                    isDirty: false,
                    touchedFields: {},
                    fieldErrors: {},
                    isSubmitting: false
                },
                logs: [
                    logEntry(wasStatusChange ? "status" : "update", wasStatusChange
                        ? `Moved task to ${updated.status}`
                        : `Updated task "${updated.title}"`, updated.title),
                    ...state.logs
                ]
            };
        }
        case "submitDraftError":
            return {
                ...state,
                errorMessage: action.payload,
                form: { ...state.form, isSubmitting: false }
            };
        case "cancelDraft": {
            if (!state.form.originalTaskId) {
                return {
                    ...state,
                    form: {
                        draftTask: null,
                        originalTaskId: null,
                        isDirty: false,
                        touchedFields: {},
                        fieldErrors: {},
                        isSubmitting: false
                    }
                };
            }
            const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
            return {
                ...state,
                form: {
                    draftTask: original ? { ...original, tags: [...original.tags] } : null,
                    originalTaskId: original?.id ?? null,
                    isDirty: false,
                    touchedFields: {},
                    fieldErrors: {},
                    isSubmitting: false
                }
            };
        }
        case "resetDraft": {
            const original = state.form.originalTaskId
                ? state.tasks.find((t) => t.id === state.form.originalTaskId)
                : null;
            return {
                ...state,
                form: {
                    ...state.form,
                    draftTask: original ? { ...original, tags: [...original.tags] } : null,
                    isDirty: false,
                    touchedFields: {},
                    fieldErrors: {}
                }
            };
        }
        case "showToast":
            return { ...state, toast: action.payload };
        case "hideToast":
            return { ...state, toast: null };
        case "showConfirm":
            return { ...state, confirmDialog: action.payload };
        case "hideConfirm":
            return { ...state, confirmDialog: null };
        case "resetWorkspace": {
            const fresh = buildDefaultWorkspace();
            return {
                ...applyWorkspace(state, fresh),
                theme: state.theme,
                logs: [logEntry("reset", "Workspace reset to default state"), ...fresh.logs]
            };
        }
        default:
            return state;
    }
}
export { normalizeTaskDraft, validateTaskDraft };
function shallowEqualTask(a, b) {
    if (!a || !b)
        return a === b;
    if (a.title !== b.title ||
        a.description !== b.description ||
        a.status !== b.status ||
        a.priority !== b.priority ||
        a.assigneeId !== b.assigneeId ||
        a.dueDate !== b.dueDate ||
        a.estimateHours !== b.estimateHours ||
        a.progress !== b.progress ||
        a.riskLevel !== b.riskLevel) {
        return false;
    }
    if (a.tags.length !== b.tags.length)
        return false;
    for (let i = 0; i < a.tags.length; i++) {
        if (a.tags[i] !== b.tags[i])
            return false;
    }
    return true;
}
