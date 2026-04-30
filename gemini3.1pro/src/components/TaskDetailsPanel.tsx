import React, { useContext } from 'react';
import { AppContext } from '../App';
import { i18n } from '../i18n';
import { validateTaskDraft, normalizeTaskDraft } from '../validation';
import { statuses, priorities, riskLevels } from '../data';
import { X, Trash2, Save, Undo } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import clsx from 'clsx';
import { TaskFormField } from '../types';

export default function TaskDetailsPanel() {
  const { state, dispatch } = useContext(AppContext);
  const { form, members } = state;
  const draft = form.draftTask;

  if (!draft) return null;

  const handleChange = (field: TaskFormField, value: any) => {
    dispatch({ type: 'editDraftField', payload: { field, value } });
  };

  const handleBlur = (field: TaskFormField) => {
    dispatch({ type: 'touchDraftField', payload: { field } });
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Convert comma separated to array on blur or save, or keep as string for input
    const val = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
    handleChange('tags', val);
  };

  const handleSave = () => {
    const errors = validateTaskDraft(draft, members);
    if (Object.keys(errors).length > 0) {
      // Show errors by touching all fields
      (Object.keys(draft) as TaskFormField[]).forEach(f => dispatch({ type: 'touchDraftField', payload: { field: f } }));
      dispatch({ type: 'showToast', payload: { type: 'error', message: "Please fix form errors before saving" } });
      return;
    }

    dispatch({ type: 'submitDraftStart' });
    try {
      const normalized = normalizeTaskDraft(draft);
      normalized.updatedAt = new Date().toISOString();
      dispatch({ type: 'submitDraftSuccess', payload: normalized });
      dispatch({ type: 'showToast', payload: { type: 'success', message: i18n.toast.taskUpdated } });
    } catch (e) {
      dispatch({ type: 'submitDraftError', payload: "Failed to update" });
    }
  };

  const handleDelete = () => {
    dispatch({ type: 'showConfirmDialog', payload: {
      type: 'delete',
      title: i18n.confirmDialog.deleteTitle,
      message: i18n.confirmDialog.deleteMessage,
      targetId: draft.id
    }});
  };

  // Re-run validation for UI error display
  const errors = validateTaskDraft(draft, members);

  const renderError = (field: TaskFormField) => {
    if (form.touchedFields[field] && errors[field]) {
      return <span className="text-xs text-[var(--danger)] mt-1 ml-1">{errors[field]}</span>;
    }
    return null;
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-md">
      <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
        <h2 className="text-lg font-semibold text-[var(--text)]">Task Details</h2>
        <div className="flex items-center gap-2">
          <button onClick={handleDelete} className="rounded p-1.5 text-[var(--muted)] hover:bg-red-50 hover:text-red-500 transition-colors" title="Delete">
            <Trash2 size={18} />
          </button>
          <button onClick={() => dispatch({ type: 'selectTask', payload: { id: '' } })} className="rounded p-1.5 text-[var(--muted)] hover:bg-[var(--surface-soft)] transition-colors" title="Close">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.title} <span className="text-red-500">*</span></label>
          <input
            value={draft.title}
            onChange={e => handleChange('title', e.target.value)}
            onBlur={() => handleBlur('title')}
            className={twMerge(clsx("form-input", form.touchedFields.title && errors.title && "border-[var(--danger)] focus:ring-[var(--danger)]"))}
            maxLength={80}
          />
          {renderError('title')}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.description}</label>
          <textarea
            value={draft.description}
            onChange={e => handleChange('description', e.target.value)}
            onBlur={() => handleBlur('description')}
            className={twMerge(clsx("form-input min-h-[100px] resize-y", form.touchedFields.description && errors.description && "border-[var(--danger)] focus:ring-[var(--danger)]"))}
            maxLength={500}
          />
          {renderError('description')}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.status}</label>
            <select value={draft.status} onChange={e => handleChange('status', e.target.value)} onBlur={() => handleBlur('status')} className="form-input">
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {renderError('status')}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.priority}</label>
            <select value={draft.priority} onChange={e => handleChange('priority', e.target.value)} onBlur={() => handleBlur('priority')} className="form-input">
              {priorities.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            {renderError('priority')}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.assignee}</label>
            <select value={draft.assigneeId} onChange={e => handleChange('assigneeId', e.target.value)} onBlur={() => handleBlur('assigneeId')} className="form-input">
              <option value="">Unassigned</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
            </select>
            {renderError('assigneeId')}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.dueDate}</label>
            <input type="date" value={draft.dueDate} onChange={e => handleChange('dueDate', e.target.value)} onBlur={() => handleBlur('dueDate')} className={twMerge(clsx("form-input", form.touchedFields.dueDate && errors.dueDate && "border-[var(--danger)] focus:ring-[var(--danger)]"))} />
            {renderError('dueDate')}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.progress}</label>
            <input type="number" min="0" max="100" value={draft.progress} onChange={e => handleChange('progress', Number(e.target.value))} onBlur={() => handleBlur('progress')} className={twMerge(clsx("form-input", form.touchedFields.progress && errors.progress && "border-[var(--danger)] focus:ring-[var(--danger)]"))} />
            {renderError('progress')}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.estimate}</label>
            <input type="number" min="0" max="200" value={draft.estimateHours} onChange={e => handleChange('estimateHours', Number(e.target.value))} onBlur={() => handleBlur('estimateHours')} className={twMerge(clsx("form-input", form.touchedFields.estimateHours && errors.estimateHours && "border-[var(--danger)] focus:ring-[var(--danger)]"))} />
            {renderError('estimateHours')}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.risk}</label>
          <select value={draft.riskLevel} onChange={e => handleChange('riskLevel', e.target.value)} onBlur={() => handleBlur('riskLevel')} className="form-input">
            {riskLevels.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          {renderError('riskLevel')}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--muted)]">{i18n.taskDetails.tags}</label>
          <input
            defaultValue={draft.tags.join(', ')}
            onBlur={(e) => { handleTagsChange(e); handleBlur('tags'); }}
            className={twMerge(clsx("form-input", form.touchedFields.tags && errors.tags && "border-[var(--danger)] focus:ring-[var(--danger)]"))}
          />
          {renderError('tags')}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-[var(--border)] p-4 bg-[var(--surface-soft)] rounded-b-2xl">
        {form.isDirty && (
          <span className="mr-auto text-xs italic text-[var(--muted)]">Unsaved changes</span>
        )}
        <button 
          onClick={() => dispatch({ type: 'cancelDraft' })} 
          disabled={!form.isDirty}
          className="btn btn-secondary flex items-center gap-1"
        >
          <Undo size={14} /> {i18n.taskDetails.cancel}
        </button>
        <button 
          onClick={handleSave} 
          disabled={!form.isDirty || form.isSubmitting}
          className="btn btn-primary flex items-center gap-1"
        >
          <Save size={14} /> {i18n.taskDetails.saveChanges}
        </button>
      </div>
    </div>
  );
}
