import type { AppState, Action, Task, TaskFormField } from './types';
import { initialTasks, initialLogs, members as allMembers, getNextTaskId, getNextLogId } from './data';
import { validateTaskDraft, normalizeTaskDraft } from './validation';

export const defaultFilters = {
  query: '',
  status: 'all' as const,
  priority: 'all' as const,
  assigneeId: 'all' as const,
  riskLevel: 'all' as const,
  tag: 'all' as const,
};

export const defaultFormState = {
  draftTask: null,
  originalTaskId: null,
  isDirty: false,
  touchedFields: {},
  fieldErrors: {},
  isSubmitting: false,
};

export const initialState: AppState = {
  tasks: initialTasks,
  logs: initialLogs,
  members: allMembers,
  filters: defaultFilters,
  sortKey: 'dueDateAsc',
  selectedTaskId: null,
  theme: 'light' as const,
  form: defaultFormState,
  loadStatus: 'idle' as const,
  saveStatus: 'idle' as const,
  importStatus: 'idle' as const,
  errorMessage: null,
  toast: null,
  confirmDialog: null,
};

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'loadStart':
      return { ...state, loadStatus: 'loading', errorMessage: null };

    case 'loadSuccess':
      return {
        ...state,
        loadStatus: 'success',
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        theme: action.payload.theme || state.theme,
        errorMessage: null,
      };

    case 'loadError':
      return {
        ...state,
        loadStatus: 'error',
        errorMessage: action.payload,
      };

    case 'saveStart':
      return { ...state, saveStatus: 'loading' };

    case 'saveSuccess':
      return {
        ...state,
        saveStatus: 'success',
        toast: { type: 'success', message: 'Workspace saved successfully' },
      };

    case 'saveError':
      return {
        ...state,
        saveStatus: 'error',
        toast: { type: 'error', message: action.payload },
      };

    case 'importStart':
      return { ...state, importStatus: 'loading' };

    case 'importSuccess':
      return {
        ...state,
        importStatus: 'success',
        tasks: action.payload.tasks,
        logs: action.payload.logs,
        theme: action.payload.theme || state.theme,
        selectedTaskId: null,
        form: defaultFormState,
        toast: { type: 'success', message: 'Workspace imported successfully' },
      };

    case 'importError':
      return {
        ...state,
        importStatus: 'error',
        toast: { type: 'error', message: action.payload },
      };

    case 'setTheme':
      return { ...state, theme: action.payload };

    case 'setFilters':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };

    case 'clearFilters':
      return { ...state, filters: defaultFilters };

    case 'setSortKey':
      return { ...state, sortKey: action.payload };

    case 'createTask': {
      const nextId = getNextTaskId(state.tasks);
      const nextLogId = getNextLogId(state.logs);
      const newTask: Task = {
        id: nextId,
        title: 'Untitled task',
        description: '',
        status: 'Backlog',
        priority: 'Medium',
        assigneeId: 'm1',
        tags: ['new'],
        dueDate: '2026-01-30',
        estimateHours: 1,
        progress: 0,
        riskLevel: 'Normal',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const newLog = {
        id: nextLogId,
        type: 'create' as const,
        message: `Created task: ${newTask.title}`,
        taskTitle: newTask.title,
        timestamp: new Date().toISOString(),
      };
      return {
        ...state,
        tasks: [...state.tasks, newTask],
        logs: [...state.logs, newLog],
        selectedTaskId: nextId,
        form: {
          draftTask: { ...newTask },
          originalTaskId: nextId,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      };
    }

    case 'deleteTask': {
      const taskToDelete = state.tasks.find((t) => t.id === action.payload.id);
      const nextLogId = getNextLogId(state.logs);
      const newLog = {
        id: nextLogId,
        type: 'delete' as const,
        message: `Deleted task: ${taskToDelete?.title || action.payload.id}`,
        taskTitle: taskToDelete?.title,
        timestamp: new Date().toISOString(),
      };
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload.id),
        logs: [...state.logs, newLog],
        selectedTaskId:
          state.selectedTaskId === action.payload.id ? null : state.selectedTaskId,
        form:
          state.selectedTaskId === action.payload.id ? defaultFormState : state.form,
        confirmDialog: null,
        toast: { type: 'info', message: 'Task deleted' },
      };
    }

    case 'selectTask': {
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

    case 'editDraftField': {
      if (!state.form.draftTask) return state;
      const { field, value } = action.payload;
      const updated = { ...state.form.draftTask };

      switch (field) {
        case 'title':
          updated.title = String(value);
          break;
        case 'description':
          updated.description = String(value);
          break;
        case 'status':
          updated.status = value as Task['status'];
          break;
        case 'priority':
          updated.priority = value as Task['priority'];
          break;
        case 'assigneeId':
          updated.assigneeId = String(value);
          break;
        case 'tags': {
          if (typeof value === 'string') {
            updated.tags = (value as string)
              .split(',')
              .map((t: string) => t.trim())
              .filter((t: string) => t.length > 0);
          } else if (Array.isArray(value)) {
            updated.tags = value as string[];
          }
          break;
        }
        case 'dueDate':
          updated.dueDate = String(value);
          break;
        case 'estimateHours':
          updated.estimateHours = Number(value);
          break;
        case 'progress':
          updated.progress = Number(value);
          break;
        case 'riskLevel':
          updated.riskLevel = value as Task['riskLevel'];
          break;
      }

      const errors = validateTaskDraft(updated, state.members);
      const touchedFields = { ...state.form.touchedFields, [field]: true };

      const visibleErrors: Partial<Record<TaskFormField, string>> = {};
      for (const key of Object.keys(errors) as TaskFormField[]) {
        if (touchedFields[key]) {
          visibleErrors[key] = errors[key];
        }
      }

      return {
        ...state,
        form: {
          ...state.form,
          draftTask: updated,
          isDirty: true,
          touchedFields,
          fieldErrors: visibleErrors,
        },
      };
    }

    case 'touchDraftField':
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

    case 'validateDraft': {
      if (!state.form.draftTask) return state;
      const errors = validateTaskDraft(state.form.draftTask, state.members);
      const allTouched: Partial<Record<TaskFormField, boolean>> = {};
      for (const key of Object.keys(errors) as TaskFormField[]) {
        allTouched[key] = true;
      }
      return {
        ...state,
        form: {
          ...state.form,
          fieldErrors: errors,
          touchedFields: { ...state.form.touchedFields, ...allTouched },
        },
      };
    }

    case 'submitDraftStart':
      return {
        ...state,
        form: { ...state.form, isSubmitting: true },
      };

    case 'submitDraftSuccess': {
      const updatedTask = action.payload;
      const nextLogId = getNextLogId(state.logs);
      const logType = state.tasks.find((t) => t.id === updatedTask.id)?.status !== updatedTask.status ? 'status' : 'update';
      const newLog = {
        id: nextLogId,
        type: logType as 'status' | 'update',
        message: `${logType === 'status' ? 'Changed status of' : 'Updated'} task: ${updatedTask.title}`,
        taskTitle: updatedTask.title,
        timestamp: new Date().toISOString(),
      };
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
        logs: [...state.logs, newLog],
        form: {
          draftTask: { ...updatedTask },
          originalTaskId: updatedTask.id,
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
        toast: { type: 'success', message: 'Task updated' },
      };
    }

    case 'submitDraftError':
      return {
        ...state,
        form: { ...state.form, isSubmitting: false },
        toast: { type: 'error', message: action.payload },
      };

    case 'cancelDraft': {
      if (state.form.originalTaskId) {
        const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
        if (original) {
          return {
            ...state,
            form: {
              draftTask: { ...original },
              originalTaskId: state.form.originalTaskId,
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
        form: defaultFormState,
        selectedTaskId: null,
      };
    }

    case 'resetDraft': {
      if (state.form.originalTaskId) {
        const original = state.tasks.find((t) => t.id === state.form.originalTaskId);
        if (original) {
          return {
            ...state,
            form: {
              draftTask: { ...original },
              originalTaskId: state.form.originalTaskId,
              isDirty: false,
              touchedFields: {},
              fieldErrors: {},
              isSubmitting: false,
            },
          };
        }
      }
      return { ...state, form: defaultFormState };
    }

    case 'dismissToast':
      return { ...state, toast: null };

    case 'showToast':
      return { ...state, toast: action.payload };

    case 'showConfirmDialog':
      return { ...state, confirmDialog: action.payload };

    case 'dismissConfirmDialog':
      return { ...state, confirmDialog: null };

    case 'confirmDialogAction':
      return state;

    default:
      return state;
  }
}