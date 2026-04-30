import { describe, it, expect } from 'vitest';
import { appReducer, initialState } from '../reducer';
import { initialTasks, members } from '../data';
import type { Task } from '../types';

describe('form interactions via reducer', () => {
  it('selecting a task creates a draftTask', () => {
    const state = { ...initialState };
    const newState = appReducer(state, { type: 'selectTask', payload: { id: 't1' } });
    expect(newState.form.draftTask).not.toBeNull();
    expect(newState.form.draftTask!.id).toBe('t1');
    expect(newState.selectedTaskId).toBe('t1');
  });

  it('editing draftTask does not modify the tasks list', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0] }, originalTaskId: 't1' } };
    const newState = appReducer(state, { type: 'editDraftField', payload: { field: 'title', value: 'Changed Title' } });
    expect(newState.form.draftTask!.title).toBe('Changed Title');
    const originalTask = newState.tasks.find((t: Task) => t.id === 't1');
    expect(originalTask!.title).toBe('Define launch success metrics');
  });

  it('title being empty returns field error', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0] }, originalTaskId: 't1', touchedFields: { title: true } } };
    const newState = appReducer(state, { type: 'editDraftField', payload: { field: 'title', value: '' } });
    expect(newState.form.fieldErrors.title).toBeTruthy();
  });

  it('progress exceeding 100 returns field error', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0] }, originalTaskId: 't1', touchedFields: { progress: true } } };
    const newState = appReducer(state, { type: 'editDraftField', payload: { field: 'progress', value: 150 } });
    expect(newState.form.fieldErrors.progress).toBeTruthy();
  });

  it('negative estimateHours returns field error', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0] }, originalTaskId: 't1', touchedFields: { estimateHours: true } } };
    const newState = appReducer(state, { type: 'editDraftField', payload: { field: 'estimateHours', value: -5 } });
    expect(newState.form.fieldErrors.estimateHours).toBeTruthy();
  });

  it('tags string input is trimmed and empty tags are filtered', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0] }, originalTaskId: 't1' } };
    const newState = appReducer(state, { type: 'editDraftField', payload: { field: 'tags', value: 'hello, , world ' } });
    expect(newState.form.draftTask!.tags).toEqual(['hello', 'world']);
  });

  it('isDirty becomes true after editing a field', () => {
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...initialTasks[0] }, originalTaskId: 't1', isDirty: false } };
    const newState = appReducer(state, { type: 'editDraftField', payload: { field: 'title', value: 'New Title' } });
    expect(newState.form.isDirty).toBe(true);
  });

  it('cancelDraft restores original task data', () => {
    const originalTask = initialTasks[0];
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...originalTask, title: 'Modified' }, originalTaskId: 't1', isDirty: true } };
    const newState = appReducer(state, { type: 'cancelDraft' });
    expect(newState.form.draftTask!.title).toBe(originalTask.title);
    expect(newState.form.isDirty).toBe(false);
  });

  it('submitDraftSuccess updates the task in the list', () => {
    const updatedTask = { ...initialTasks[0], title: 'Updated Title', updatedAt: new Date().toISOString() };
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...updatedTask }, originalTaskId: 't1', isDirty: true } };
    const newState = appReducer(state, { type: 'submitDraftSuccess', payload: updatedTask });
    const taskInList = newState.tasks.find((t: Task) => t.id === 't1');
    expect(taskInList!.title).toBe('Updated Title');
  });

  it('submitDraftSuccess clears dirty state', () => {
    const updatedTask = { ...initialTasks[0], title: 'Updated Title', updatedAt: new Date().toISOString() };
    const state = { ...initialState, selectedTaskId: 't1', form: { ...initialState.form, draftTask: { ...updatedTask }, originalTaskId: 't1', isDirty: true } };
    const newState = appReducer(state, { type: 'submitDraftSuccess', payload: updatedTask });
    expect(newState.form.isDirty).toBe(false);
  });
});