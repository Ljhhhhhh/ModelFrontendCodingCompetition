import React, { useCallback } from "react";
import type { Task, Member, FormState, TaskFormField, TaskStatus, Priority, RiskLevel } from "../types";
import { statuses, priorities, riskLevels } from "../data";
import { t } from "../i18n";

type Props = {
  form: FormState;
  members: Member[];
  onSave: () => void;
  onCancel: () => void;
  onReset: () => void;
  onDelete: () => void;
  onEditField: (field: TaskFormField, value: unknown) => void;
  onTouchField: (field: TaskFormField) => void;
};

export default function TaskDetailsPanel({
  form,
  members,
  onSave,
  onCancel,
  onReset,
  onDelete,
  onEditField,
  onTouchField,
}: Props) {
  const { draftTask, isDirty, touchedFields, fieldErrors, isSubmitting } = form;

  const showError = useCallback(
    (field: TaskFormField) => {
      return touchedFields[field] && fieldErrors[field] ? fieldErrors[field] : undefined;
    },
    [touchedFields, fieldErrors]
  );

  const hasErrors = Object.values(fieldErrors).some((e) => !!e);

  if (!draftTask) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col items-center justify-center h-full min-h-[400px]">
        <svg className="w-12 h-12 text-[var(--muted)] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
        <p className="text-[var(--muted)] text-sm">{t.taskDetails.noTask}</p>
      </div>
    );
  }

  const err = showError("title");
  const descErr = showError("description");
  const statusErr = showError("status");
  const priorityErr = showError("priority");
  const assigneeErr = showError("assigneeId");
  const dueDateErr = showError("dueDate");
  const estimateErr = showError("estimateHours");
  const progressErr = showError("progress");
  const riskErr = showError("riskLevel");
  const tagsErr = showError("tags");

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm overflow-y-auto max-h-[calc(100vh-120px)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[var(--text)]">Task Details</h3>
        <div className="flex gap-2">
          <button
            onClick={onDelete}
            className="px-2.5 py-1 text-xs rounded-lg border border-[var(--danger)] text-[var(--danger)] hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            {t.taskDetails.deleteBtn}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.title}</label>
          <input
            type="text"
            value={draftTask.title}
            onChange={(e) => onEditField("title", e.target.value)}
            onBlur={() => onTouchField("title")}
            className={`w-full text-sm ${err ? "border-[var(--danger)]!" : ""}`}
            maxLength={80}
          />
          {err && <p className="text-[10px] text-[var(--danger)] mt-1">{err}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.description}</label>
          <textarea
            value={draftTask.description}
            onChange={(e) => onEditField("description", e.target.value)}
            onBlur={() => onTouchField("description")}
            className={`w-full text-sm min-h-[80px] resize-y ${descErr ? "border-[var(--danger)]!" : ""}`}
            maxLength={500}
          />
          <div className="flex justify-between mt-1">
            {descErr && <p className="text-[10px] text-[var(--danger)]">{descErr}</p>}
            <p className="text-[10px] text-[var(--muted)] ml-auto">{draftTask.description.length}/500</p>
          </div>
        </div>

        {/* Status & Priority row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.status}</label>
            <select
              value={draftTask.status}
              onChange={(e) => onEditField("status", e.target.value as TaskStatus)}
              onBlur={() => onTouchField("status")}
              className="w-full text-sm"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {statusErr && <p className="text-[10px] text-[var(--danger)] mt-1">{statusErr}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.priority}</label>
            <select
              value={draftTask.priority}
              onChange={(e) => onEditField("priority", e.target.value as Priority)}
              onBlur={() => onTouchField("priority")}
              className="w-full text-sm"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            {priorityErr && <p className="text-[10px] text-[var(--danger)] mt-1">{priorityErr}</p>}
          </div>
        </div>

        {/* Assignee & Risk row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.assignee}</label>
            <select
              value={draftTask.assigneeId}
              onChange={(e) => onEditField("assigneeId", e.target.value)}
              onBlur={() => onTouchField("assigneeId")}
              className="w-full text-sm"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
              ))}
            </select>
            {assigneeErr && <p className="text-[10px] text-[var(--danger)] mt-1">{assigneeErr}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.riskLevel}</label>
            <select
              value={draftTask.riskLevel}
              onChange={(e) => onEditField("riskLevel", e.target.value as RiskLevel)}
              onBlur={() => onTouchField("riskLevel")}
              className="w-full text-sm"
            >
              {riskLevels.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            {riskErr && <p className="text-[10px] text-[var(--danger)] mt-1">{riskErr}</p>}
          </div>
        </div>

        {/* Due Date & Estimate row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.dueDate}</label>
            <input
              type="date"
              value={draftTask.dueDate}
              onChange={(e) => onEditField("dueDate", e.target.value)}
              onBlur={() => onTouchField("dueDate")}
              className={`w-full text-sm ${dueDateErr ? "border-[var(--danger)]!" : ""}`}
            />
            {dueDateErr && <p className="text-[10px] text-[var(--danger)] mt-1">{dueDateErr}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">{t.taskDetails.estimateHours}</label>
            <input
              type="number"
              value={draftTask.estimateHours}
              onChange={(e) => onEditField("estimateHours", parseFloat(e.target.value) || 0)}
              onBlur={() => onTouchField("estimateHours")}
              className={`w-full text-sm ${estimateErr ? "border-[var(--danger)]!" : ""}`}
              min={0}
              max={200}
            />
            {estimateErr && <p className="text-[10px] text-[var(--danger)] mt-1">{estimateErr}</p>}
          </div>
        </div>

        {/* Progress */}
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">
            {t.taskDetails.progress} ({draftTask.progress}%)
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={draftTask.progress}
            onChange={(e) => onEditField("progress", parseInt(e.target.value))}
            onBlur={() => onTouchField("progress")}
            className="w-full accent-[var(--accent)]"
          />
          {progressErr && <p className="text-[10px] text-[var(--danger)] mt-1">{progressErr}</p>}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">
            {t.taskDetails.tags} <span className="text-[var(--muted)]">({t.taskDetails.tagsHint})</span>
          </label>
          <input
            type="text"
            value={draftTask.tags.join(", ")}
            onChange={(e) => {
              const tags = e.target.value.split(",").map((t) => t.trim());
              onEditField("tags", tags);
            }}
            onBlur={() => onTouchField("tags")}
            className={`w-full text-sm ${tagsErr ? "border-[var(--danger)]!" : ""}`}
          />
          {tagsErr && <p className="text-[10px] text-[var(--danger)] mt-1">{tagsErr}</p>}
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-3 text-[10px] text-[var(--muted)]">
          <div>
            <span className="font-medium">{t.taskDetails.createdAt}:</span>{" "}
            {new Date(draftTask.createdAt).toLocaleDateString()}
          </div>
          <div>
            <span className="font-medium">{t.taskDetails.updatedAt}:</span>{" "}
            {new Date(draftTask.updatedAt).toLocaleDateString()}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
          <button
            onClick={onSave}
            disabled={!isDirty || isSubmitting || hasErrors}
            className="flex-1 px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving…" : t.taskDetails.saveBtn}
          </button>
          <button
            onClick={onCancel}
            disabled={!isDirty && !form.originalTaskId}
            className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)] transition-colors disabled:opacity-50"
          >
            {t.taskDetails.cancelBtn}
          </button>
          <button
            onClick={onReset}
            disabled={!isDirty}
            className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-soft)] transition-colors disabled:opacity-50"
          >
            {t.taskDetails.resetBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
