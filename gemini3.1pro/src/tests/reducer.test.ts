import { describe, it, expect } from 'vitest';
import { appReducer } from '../reducer';
import { AppState } from '../types';
import { initialTasks } from '../data';

describe('reducer', () => {
  const baseState: AppState = {
    tasks: initialTasks,
    logs: [],
    members: [],
    filters: { query: "", status: "all", priority: "all", assigneeId: "all", riskLevel: "all", tag: "all" },
    sortKey: "dueDateAsc",
    selectedTaskId: null,
    theme: "light",
    form: { draftTask: null, originalTaskId: null, isDirty: false, touchedFields: {}, fieldErrors: {}, isSubmitting: false },
    loadStatus: "idle",
    saveStatus: "idle",
    importStatus: "idle",
    errorMessage: null,
    toast: null,
    confirmDialog: null
  };

  it('should create task', () => {
    const state = appReducer(baseState, { type: 'createTask' });
    expect(state.tasks.length).toBe(11);
    expect(state.tasks[10].id).toBe('t11');
    expect(state.selectedTaskId).toBe('t11');
  });

  it('should delete task', () => {
    const stateWithSelection = { ...baseState, selectedTaskId: 't2', form: { ...baseState.form, originalTaskId: 't2' } };
    const state = appReducer(stateWithSelection, { type: 'deleteTask', payload: { id: 't2' } });
    expect(state.tasks.find(t => t.id === 't2')).toBeUndefined();
    expect(state.selectedTaskId).toBeNull();
    expect(state.form.draftTask).toBeNull();
  });

  it('should change theme without affecting tasks', () => {
    const state = appReducer(baseState, { type: 'setTheme', payload: 'dark' });
    expect(state.theme).toBe('dark');
    expect(state.tasks.length).toBe(10);
  });

  it('should handle loadStart', () => {
    const state = appReducer(baseState, { type: 'loadStart' });
    expect(state.loadStatus).toBe('loading');
  });

  it('should handle loadError', () => {
    const state = appReducer(baseState, { type: 'loadError', payload: 'error msg' });
    expect(state.loadStatus).toBe('error');
    expect(state.errorMessage).toBe('error msg');
  });

  it('should handle saveStart', () => {
    const state = appReducer(baseState, { type: 'saveStart' });
    expect(state.saveStatus).toBe('loading');
  });

  it('should handle importSuccess', () => {
    const newState = appReducer(baseState, { 
      type: 'importSuccess', 
      payload: { version: 1, tasks: [], logs: [], theme: 'dark' }
    });
    expect(newState.tasks.length).toBe(0);
    expect(newState.theme).toBe('dark');
  });
});
