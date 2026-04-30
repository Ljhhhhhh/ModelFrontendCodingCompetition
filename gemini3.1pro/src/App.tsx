import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AppState, Action } from './types';
import { appReducer } from './reducer';
import { members } from './data';
import { fetchInitialWorkspace, saveWorkspace } from './mockApi';
import { loadState, saveState } from './storage';
import Header from './components/Header';
import StatCards from './components/StatCards';
import HealthScene3D from './components/HealthScene3D';
import ChartsPanel from './components/ChartsPanel';
import FiltersBar from './components/FiltersBar';
import KanbanBoard from './components/KanbanBoard';
import TaskDetailsPanel from './components/TaskDetailsPanel';
import ActivityLogPanel from './components/ActivityLog';
import Toast from './components/Toast';
import ConfirmDialog from './components/ConfirmDialog';
import EmptyState from './components/EmptyState';
import { i18n } from './i18n';

const initialState: AppState = {
  tasks: [],
  logs: [],
  members,
  filters: { query: "", status: "all", priority: "all", assigneeId: "all", riskLevel: "all", tag: "all" },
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

export const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({ state: initialState, dispatch: () => {} });

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Bootstrap logic
  useEffect(() => {
    const bootstrap = async () => {
      dispatch({ type: 'loadStart' });
      const localData = loadState();
      
      if (localData) {
        dispatch({ type: 'loadSuccess', payload: localData });
      } else {
        try {
          const apiData = await fetchInitialWorkspace();
          dispatch({ type: 'loadSuccess', payload: apiData });
        } catch (error) {
          console.error(error);
          dispatch({ type: 'loadError', payload: "Failed to load from API" });
          dispatch({ type: 'showToast', payload: { type: 'error', message: i18n.toast.loadError } });
          
          // Fallback
          import('./data').then(m => {
            dispatch({ type: 'loadSuccess', payload: { version: 1, tasks: m.initialTasks, logs: m.initialLogs, theme: 'light' } });
          });
        }
      }
    };

    bootstrap();
  }, []);

  // Theme observer
  useEffect(() => {
    if (state.theme) {
      document.documentElement.setAttribute('data-theme', state.theme);
    }
  }, [state.theme]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function AppContent() {
  const { state, dispatch } = useContext(AppContext);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      } else if (e.key === 'Escape') {
        if (state.confirmDialog) {
          dispatch({ type: 'hideConfirmDialog' });
        } else if (state.selectedTaskId && !state.form.isDirty) {
          dispatch({ type: 'selectTask', payload: { id: '' } }); // deselect hack
        }
      } else if (e.key === '/') {
        e.preventDefault();
        document.getElementById('search-input')?.focus();
      } else if (e.key === 'n') {
        e.preventDefault();
        dispatch({ type: 'createTask' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleSave = async () => {
    dispatch({ type: 'saveStart' });
    try {
      const payload = {
        version: 1 as const,
        tasks: state.tasks,
        logs: state.logs,
        theme: state.theme
      };
      const result = await saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: 'saveSuccess', payload: { savedAt: result.savedAt } });
      dispatch({ type: 'showToast', payload: { type: 'success', message: i18n.toast.saveSuccess } });
    } catch (e) {
      dispatch({ type: 'saveError', payload: "Failed to save" });
      dispatch({ type: 'showToast', payload: { type: 'error', message: i18n.toast.saveError } });
    }
  };

  if (state.loadStatus === 'loading') {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-[var(--accent)]"></div>
          <p className="mt-4 text-[var(--muted)]">{i18n.status.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-12 text-[var(--text)] transition-colors duration-300">
      <Header onSave={handleSave} />
      <main className="container mx-auto mt-6 flex max-w-7xl flex-col gap-6 px-4">
        <StatCards />
        
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="h-[400px] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm lg:w-1/3">
            <h2 className="mb-2 text-sm font-semibold text-[var(--muted)]">{i18n.stats.health}</h2>
            <HealthScene3D />
          </div>
          <div className="h-[400px] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm lg:w-2/3">
            <ChartsPanel />
          </div>
        </div>

        <FiltersBar />

        <div className="flex flex-col gap-6 xl:flex-row">
          <div className="flex-1 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <KanbanBoard />
          </div>
          {state.selectedTaskId && (
            <div className="w-full shrink-0 xl:w-[400px]">
              <TaskDetailsPanel />
            </div>
          )}
        </div>

        <ActivityLogPanel />
      </main>

      <Toast />
      <ConfirmDialog />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
