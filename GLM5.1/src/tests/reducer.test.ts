import { describe, it, expect } from 'vitest';
import { appReducer, initialState } from '../reducer';
import type { Action, WorkspacePayload } from '../types';
import { initialTasks, initialLogs } from '../data';

describe('appReducer', () => {
  it('createTask increases task count to 11', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'createTask' });
    expect(newState.tasks).toHaveLength(11);
  });

  it('createTask generates id t11', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'createTask' });
    expect(newState.tasks.find((t) => t.id === 't11')).toBeDefined();
  });

  it('deleteTask removes the task from the list', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'deleteTask', payload: { id: 't2' } });
    expect(newState.tasks.find((t) => t.id === 't2')).toBeUndefined();
  });

  it('deleteTask clears selectedTaskId if it was the deleted task', () => {
    const state = { ...initialState, selectedTaskId: 't2', form: { ...initialState.form, draftTask: { ...initialTasks[1] }, originalTaskId: 't2' } };
    const newState = appReducer(state, { type: 'deleteTask', payload: { id: 't2' } });
    expect(newState.selectedTaskId).toBeNull();
  });

  it('deleteTask clears draftTask if it was the deleted task', () => {
    const state = { ...initialState, selectedTaskId: 't2', form: { ...initialState.form, draftTask: { ...initialTasks[1] }, originalTaskId: 't2' } };
    const newState = appReducer(state, { type: 'deleteTask', payload: { id: 't2' } });
    expect(newState.form.draftTask).toBeNull();
  });

  it('setTheme does not change task count', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'setTheme', payload: 'dark' });
    expect(newState.tasks).toHaveLength(10);
    expect(newState.theme).toBe('dark');
  });

  it('default theme is light', () => {
    expect(initialState.theme).toBe('light');
  });

  it('loadStart sets loadStatus to loading', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'loadStart' });
    expect(newState.loadStatus).toBe('loading');
  });

  it('loadError sets loadStatus to error and errorMessage is not empty', () => {
    const state = { ...initialState, loadStatus: 'loading' as const };
    const newState = appReducer(state, { type: 'loadError', payload: 'Network error' });
    expect(newState.loadStatus).toBe('error');
    expect(newState.errorMessage).toBeTruthy();
  });

  it('saveStart sets saveStatus to loading', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'saveStart' });
    expect(newState.saveStatus).toBe('loading');
  });

  it('importSuccess replaces task data', () => {
    const newPayload: WorkspacePayload = {
      version: 1,
      tasks: [{ ...initialTasks[0], id: 't_new', title: 'New task' }],
      logs: initialLogs,
      theme: 'dark',
    };
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'importSuccess', payload: newPayload });
    expect(newState.tasks).toHaveLength(1);
    expect(newState.tasks[0].title).toBe('New task');
  });

  it('selectTask sets selectedTaskId and creates draftTask', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'selectTask', payload: { id: 't1' } });
    expect(newState.selectedTaskId).toBe('t1');
    expect(newState.form.draftTask).not.toBeNull();
    expect(newState.form.draftTask!.id).toBe('t1');
  });

  it('editDraftField modifies draftTask without modifying tasks', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0] }, originalTaskId: 't1' } };
    const newState = appReducer(state, { type: 'editDraftField', payload: { field: 'title', value: 'New Title' } });
    expect(newState.form.draftTask!.title).toBe('New Title');
    expect(newState.tasks.find((t) => t.id === 't1')!.title).toBe('Define launch success metrics');
  });

  it('cancelDraft restores original task data', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0], title: 'Modified' }, originalTaskId: 't1', isDirty: true } };
    const newState = appReducer(state, { type: 'cancelDraft' });
    expect(newState.form.draftTask!.title).toBe('Define launch success metrics');
    expect(newState.form.isDirty).toBe(false);
  });

  it('clearFilters resets all filters', () => {
    const state = { ...initialState, filters: { ...initialState.filters, query: 'test', status: 'Done' as const } };
    const newState = appReducer(state, { type: 'clearFilters' });
    expect(newState.filters.query).toBe('');
    expect(newState.filters.status).toBe('all');
  });

  it('setSortKey updates sortKey', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'setSortKey', payload: 'priorityDesc' });
    expect(newState.sortKey).toBe('priorityDesc');
  });
});