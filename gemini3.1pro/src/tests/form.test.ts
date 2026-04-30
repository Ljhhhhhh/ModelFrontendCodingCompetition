import { describe, it, expect } from 'vitest';
import { appReducer } from '../reducer';
import { AppState } from '../types';
import { initialTasks } from '../data';

describe('form state', () => {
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

  it('should select task and generate draftTask', () => {
    const state = appReducer(baseState, { type: 'selectTask', payload: { id: 't1' } });
    expect(state.selectedTaskId).toBe('t1');
    expect(state.form.draftTask).toBeDefined();
    expect(state.form.draftTask?.id).toBe('t1');
    expect(state.form.isDirty).toBe(false);
  });

  it('editing draftTask should not modify main tasks immediately', () => {
    let state = appReducer(baseState, { type: 'selectTask', payload: { id: 't1' } });
    state = appReducer(state, { type: 'editDraftField', payload: { field: 'title', value: 'New Title' } });
    
    expect(state.form.isDirty).toBe(true);
    expect(state.form.draftTask?.title).toBe('New Title');
    expect(state.tasks.find(t => t.id === 't1')?.title).not.toBe('New Title');
  });

  it('cancelDraft should restore draftTask', () => {
    let state = appReducer(baseState, { type: 'selectTask', payload: { id: 't1' } });
    const originalTitle = state.form.draftTask?.title;
    state = appReducer(state, { type: 'editDraftField', payload: { field: 'title', value: 'New Title' } });
    state = appReducer(state, { type: 'cancelDraft' });
    
    expect(state.form.isDirty).toBe(false);
    expect(state.form.draftTask?.title).toBe(originalTitle);
  });

  it('submitDraftSuccess should update main tasks and clear dirty', () => {
    let state = appReducer(baseState, { type: 'selectTask', payload: { id: 't1' } });
    state = appReducer(state, { type: 'editDraftField', payload: { field: 'title', value: 'New Title' } });
    
    const updatedTask = { ...state.form.draftTask! };
    state = appReducer(state, { type: 'submitDraftSuccess', payload: updatedTask });
    
    expect(state.form.isDirty).toBe(false);
    expect(state.tasks.find(t => t.id === 't1')?.title).toBe('New Title');
  });
});
