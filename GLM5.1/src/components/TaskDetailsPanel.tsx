import React, { useCallback, useRef, useEffect } from 'react';
import type { AppState, Action, TaskFormField, Member } from '../types';
import { validateTaskDraft, normalizeTaskDraft } from '../validation';
import t from '../i18n';

type TaskDetailsPanelProps = {
  state: AppState;
  dispatch: React.Dispatch<Action>;
};

export default function TaskDetailsPanel({ state, dispatch }: TaskDetailsPanelProps) {
  const { form, selectedTaskId, tasks, members } = state;
  const draft = form.draftTask;
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (Object.keys(form.fieldErrors).length > 0 && form.touchedFields) {
      const firstErrorField = Object.keys(form.fieldErrors)[0] as TaskFormField;
      const el = document.querySelector(`[data-field="${firstErrorField}"]`) as HTMLElement;
      if (el) el.focus();
    }
  }, [form.fieldErrors, form.touchedFields]);

  const handleFieldChange = useCallback(
    (field: TaskFormField, value: unknown) => {
      dispatch({ type: 'editDraftField', payload: { field, value } });
    },
    [dispatch]
  );

  const handleBlur = useCallback(
    (field: TaskFormField) => {
      dispatch({ type: 'touchDraftField', payload: { field } });
    },
    [dispatch]
  );

  const handleSubmit = useCallback(async () => {
    if (!draft) return;
    const errors = validateTaskDraft(draft, members);
    dispatch({ type: 'validateDraft' });
    if (Object.keys(errors).length > 0) {
      dispatch({
        type: 'showToast',
        payload: { type: 'error', message: t.toast.validationFailed },
      });
      return;
    }
    const normalized = normalizeTaskDraft(draft);
    dispatch({ type: 'submitDraftStart' });
    await new Promise((r) => setTimeout(r, 200));
    dispatch({ type: 'submitDraftSuccess', payload: normalized });
  }, [draft, members, dispatch]);

  const handleCancel = useCallback(() => {
    dispatch({ type: 'cancelDraft' });
  }, [dispatch]);

  const handleReset = useCallback(() => {
    dispatch({ type: 'resetDraft' });
  }, [dispatch]);

  const handleDelete = useCallback(() => {
    if (!selectedTaskId) return;
    dispatch({
      type: 'showConfirmDialog',
      payload: {
        type: 'delete',
        title: t.confirmDialog.deleteTitle,
        message: t.confirmDialog.deleteMessage,
        targetId: selectedTaskId,
      },
    });
  }, [selectedTaskId, dispatch]);

  if (!selectedTaskId || !draft) {
    return (
      <div className="flex h-full items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="text-center">
          <div className="text-4xl mb-3 opacity-30">📋</div>
          <p className="text-sm text-[var(--muted)]">{t.taskDetails.noTaskSelected}</p>
          <p className="text-xs text-[var(--muted)] mt-1">{t.taskDetails.noTaskSelectedDesc}</p>
        </div>
      </div>
    );
  }

  const memberOptions = members;
  const originalTask = tasks.find((t) => t.id === selectedTaskId);
  const tagsString = draft.tags.join(', ');

  const inputClass =
    'w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none';
  const labelClass = 'block text-xs font-medium text-[var(--muted)] mb-1';
  const errorClass = 'text-xs text-[var(--danger)] mt-0.5';

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 200px)' }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[var(--text)]">{t.taskDetails.title}</h3>
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            className="rounded-lg border border-[var(--danger)] px-2 py-1 text-xs text-[var(--danger)] hover:bg-[var(--danger)] hover:text-white transition-colors"
          >
            {t.taskDetails.delete}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className={labelClass} htmlFor="draft-title">
            {t.taskDetails.titleField} <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="draft-title"
            data-field="title"
            ref={titleRef}
            value={draft.title}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            onBlur={() => handleBlur('title')}
            className={`${inputClass} ${form.fieldErrors.title ? 'border-[var(--danger)]' : ''}`}
          />
          {form.fieldErrors.title && (
            <p className={errorClass}>{form.fieldErrors.title}</p>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor="draft-description">
            {t.taskDetails.descriptionField}
          </label>
          <textarea
            id="draft-description"
            data-field="description"
            value={draft.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            onBlur={() => handleBlur('description')}
            rows={3}
            className={`${inputClass} ${form.fieldErrors.description ? 'border-[var(--danger)]' : ''}`}
          />
          {form.fieldErrors.description && (
            <p className={errorClass}>{form.fieldErrors.description}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="draft-status">
              {t.taskDetails.statusField}
            </label>
            <select
              id="draft-status"
              data-field="status"
              value={draft.status}
              onChange={(e) => handleFieldChange('status', e.target.value)}
              onBlur={() => handleBlur('status')}
              className={inputClass}
            >
              <option value="Backlog">Backlog</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Review">Review</option>
              <option value="Done">Done</option>
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="draft-priority">
              {t.taskDetails.priorityField}
            </label>
            <select
              id="draft-priority"
              data-field="priority"
              value={draft.priority}
              onChange={(e) => handleFieldChange('priority', e.target.value)}
              onBlur={() => handleBlur('priority')}
              className={inputClass}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="draft-assignee">
              {t.taskDetails.assigneeField}
            </label>
            <select
              id="draft-assignee"
              data-field="assigneeId"
              value={draft.assigneeId}
              onChange={(e) => handleFieldChange('assigneeId', e.target.value)}
              onBlur={() => handleBlur('assigneeId')}
              className={`${inputClass} ${form.fieldErrors.assigneeId ? 'border-[var(--danger)]' : ''}`}
            >
              {memberOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
            {form.fieldErrors.assigneeId && (
              <p className={errorClass}>{form.fieldErrors.assigneeId}</p>
            )}
          </div>

          <div>
            <label className={labelClass} htmlFor="draft-risk">
              {t.taskDetails.riskLevelField}
            </label>
            <select
              id="draft-risk"
              data-field="riskLevel"
              value={draft.riskLevel}
              onChange={(e) => handleFieldChange('riskLevel', e.target.value)}
              onBlur={() => handleBlur('riskLevel')}
              className={inputClass}
            >
              <option value="Normal">Normal</option>
              <option value="At Risk">At Risk</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="draft-tags">
            {t.taskDetails.tagsField}
          </label>
          <input
            id="draft-tags"
            data-field="tags"
            value={tagsString}
            onChange={(e) => handleFieldChange('tags', e.target.value)}
            onBlur={() => handleBlur('tags')}
            className={`${inputClass} ${form.fieldErrors.tags ? 'border-[var(--danger)]' : ''}`}
          />
          <p className="text-[10px] text-[var(--muted)] mt-0.5">{t.taskDetails.tagsHint}</p>
          {form.fieldErrors.tags && (
            <p className={errorClass}>{form.fieldErrors.tags}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="draft-due">
              {t.taskDetails.dueDateField}
            </label>
            <input
              id="draft-due"
              data-field="dueDate"
              type="date"
              value={draft.dueDate}
              onChange={(e) => handleFieldChange('dueDate', e.target.value)}
              onBlur={() => handleBlur('dueDate')}
              className={`${inputClass} ${form.fieldErrors.dueDate ? 'border-[var(--danger)]' : ''}`}
            />
            {form.fieldErrors.dueDate && (
              <p className={errorClass}>{form.fieldErrors.dueDate}</p>
            )}
          </div>

          <div>
            <label className={labelClass} htmlFor="draft-estimate">
              {t.taskDetails.estimateHoursField}
            </label>
            <input
              id="draft-estimate"
              data-field="estimateHours"
              type="number"
              min={0}
              max={200}
              value={draft.estimateHours}
              onChange={(e) => handleFieldChange('estimateHours', Number(e.target.value))}
              onBlur={() => handleBlur('estimateHours')}
              className={`${inputClass} ${form.fieldErrors.estimateHours ? 'border-[var(--danger)]' : ''}`}
            />
            {form.fieldErrors.estimateHours && (
              <p className={errorClass}>{form.fieldErrors.estimateHours}</p>
            )}
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="draft-progress">
            {t.taskDetails.progressField}: {draft.progress}%
          </label>
          <input
            id="draft-progress"
            data-field="progress"
            type="range"
            min={0}
            max={100}
            value={draft.progress}
            onChange={(e) => handleFieldChange('progress', Number(e.target.value))}
            onBlur={() => handleBlur('progress')}
            className="w-full"
          />
          {form.fieldErrors.progress && (
            <p className={errorClass}>{form.fieldErrors.progress}</p>
          )}
        </div>

        {originalTask && (
          <div className="text-[10px] text-[var(--muted)] pt-2 border-t border-[var(--border)]">
            <p>{t.taskDetails.createdAt}: {new Date(originalTask.createdAt).toLocaleString()}</p>
            <p>{t.taskDetails.updatedAt}: {new Date(originalTask.updatedAt).toLocaleString()}</p>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSubmit}
            disabled={!form.isDirty || form.isSubmitting}
            className="flex-1 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {form.isSubmitting ? t.taskDetails.submitting : t.taskDetails.saveChanges}
          </button>
          <button
            onClick={handleCancel}
            className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] hover:opacity-80 transition-opacity"
          >
            {t.taskDetails.cancel}
          </button>
          <button
            onClick={handleReset}
            disabled={!form.isDirty}
            className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--muted)] hover:opacity-80 disabled:opacity-30 transition-opacity"
          >
            {t.taskDetails.reset}
          </button>
        </div>
      </div>
    </div>
  );
}