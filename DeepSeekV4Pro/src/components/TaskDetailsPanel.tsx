import { useCallback, useRef, useEffect } from "react";
import { useAppState } from "../appContext";
import { members as memberData, statuses, priorities, riskLevels } from "../data";
import type { TaskFormField, Task } from "../types";
import { validateTaskDraft, normalizeTaskDraft } from "../validation";
import { DICT } from "../i18n";

export default function TaskDetailsPanel() {
  const { state, dispatch } = useAppState();
  const { form, selectedTaskId, members } = state;
  const firstErrorRef = useRef<HTMLElement | null>(null);

  const isNewTask = form.originalTaskId
    ? !state.tasks.find((t) => t.id === form.originalTaskId)
    : true;

  useEffect(() => {
    if (firstErrorRef.current) {
      firstErrorRef.current.focus();
    }
  }, [form.fieldErrors]);

  const handleFieldChange = (field: TaskFormField, value: unknown) => {
    dispatch({ type: "editDraftField", payload: { field, value } });
  };

  const handleFieldBlur = (field: TaskFormField) => {
    dispatch({ type: "touchDraftField", payload: { field } });
  };

  const getFieldError = (field: TaskFormField): string | undefined => {
    if (form.touchedFields[field] || form.isSubmitting) {
      return form.fieldErrors[field];
    }
    return undefined;
  };

  const handleSubmit = useCallback(() => {
    if (!form.draftTask || !form.originalTaskId) return;

    const normalized = normalizeTaskDraft(form.draftTask);
    const errors = validateTaskDraft(normalized, members);

    if (Object.keys(errors).length > 0) {
      dispatch({ type: "validateDraft" });
      return;
    }

    dispatch({ type: "submitDraftStart" });

    try {
      const now = new Date().toISOString();
      const updatedTask: Task = {
        ...normalized,
        updatedAt: now,
      };
      dispatch({ type: "submitDraftSuccess", payload: updatedTask });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Save failed";
      dispatch({ type: "submitDraftError", payload: msg });
    }
  }, [form.draftTask, form.originalTaskId, members, dispatch]);

  const handleCancel = () => {
    if (form.isDirty) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: DICT.confirm.discardTitle,
          message: DICT.confirm.discardMessage,
        },
      });
      return;
    }
    dispatch({ type: "cancelDraft" });
  };

  const handleDelete = () => {
    if (!form.originalTaskId) return;
    dispatch({
      type: "showConfirmDialog",
      payload: {
        type: "delete",
        title: DICT.confirm.deleteTitle,
        message: DICT.confirm.deleteMessage,
        targetId: form.originalTaskId,
      },
    });
  };

  const handleResetForm = () => {
    if (form.isDirty) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: DICT.confirm.discardTitle,
          message: DICT.confirm.discardMessage,
        },
      });
      return;
    }
    dispatch({ type: "resetDraft" });
  };

  if (!form.draftTask) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6">
        <h2 className="text-sm font-semibold text-[var(--text)] uppercase tracking-wide mb-4">
          {DICT.taskDetails.title}
        </h2>
        <p className="text-[var(--muted)] text-sm text-center py-8">
          {DICT.taskDetails.noTaskSelected}
        </p>
      </div>
    );
  }

  const draft = form.draftTask;
  const hasErrors = Object.keys(form.fieldErrors).length > 0;

  const formFieldClass =
    "w-full px-3 py-2 rounded-lg border text-sm bg-[var(--surface)] transition-colors focus:outline-none focus:ring-2";

  const errorInputClass = "border-[var(--danger)]";
  const normalInputClass = "border-[var(--border)] text-[var(--text)] focus:ring-[var(--accent)]";

  const inputClass = (field: TaskFormField) =>
    `${formFieldClass} ${
      getFieldError(field) ? errorInputClass : normalInputClass
    }`;

  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[var(--text)] uppercase tracking-wide">
          {DICT.taskDetails.title}
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleResetForm}
            className="px-2 py-1 text-[10px] text-[var(--muted)] hover:text-[var(--text)] transition-colors"
          >
            {DICT.taskDetails.resetForm}
          </button>
        </div>
      </div>

      <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto pr-1">
        {/* Title */}
        <div>
          <label
            htmlFor="field-title"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            {DICT.taskDetails.titleLabel}
          </label>
          <input
            id="field-title"
            ref={(el) => {
              if (getFieldError("title") && !firstErrorRef.current) {
                (firstErrorRef as React.MutableRefObject<HTMLElement | null>).current = el;
              }
            }}
            type="text"
            value={draft.title}
            onChange={(e) => handleFieldChange("title", e.target.value)}
            onBlur={() => handleFieldBlur("title")}
            className={inputClass("title")}
            disabled={form.isSubmitting}
          />
          {getFieldError("title") && (
            <p className="text-[10px] text-[var(--danger)] mt-1">{getFieldError("title")}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="field-description"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            {DICT.taskDetails.descriptionLabel}
          </label>
          <textarea
            id="field-description"
            value={draft.description}
            onChange={(e) => handleFieldChange("description", e.target.value)}
            onBlur={() => handleFieldBlur("description")}
            rows={3}
            className={inputClass("description")}
            disabled={form.isSubmitting}
          />
          {getFieldError("description") && (
            <p className="text-[10px] text-[var(--danger)] mt-1">
              {getFieldError("description")}
            </p>
          )}
        </div>

        {/* Status + Priority */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="field-status"
              className="block text-xs font-medium text-[var(--muted)] mb-1"
            >
              {DICT.taskDetails.statusLabel}
            </label>
            <select
              id="field-status"
              value={draft.status}
              onChange={(e) => handleFieldChange("status", e.target.value)}
              onBlur={() => handleFieldBlur("status")}
              className={inputClass("status")}
              disabled={form.isSubmitting}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="field-priority"
              className="block text-xs font-medium text-[var(--muted)] mb-1"
            >
              {DICT.taskDetails.priorityLabel}
            </label>
            <select
              id="field-priority"
              value={draft.priority}
              onChange={(e) => handleFieldChange("priority", e.target.value)}
              onBlur={() => handleFieldBlur("priority")}
              className={inputClass("priority")}
              disabled={form.isSubmitting}
            >
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Assignee + Risk */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="field-assignee"
              className="block text-xs font-medium text-[var(--muted)] mb-1"
            >
              {DICT.taskDetails.assigneeLabel}
            </label>
            <select
              id="field-assignee"
              value={draft.assigneeId}
              onChange={(e) => handleFieldChange("assigneeId", e.target.value)}
              onBlur={() => handleFieldBlur("assigneeId")}
              className={inputClass("assigneeId")}
              disabled={form.isSubmitting}
            >
              {memberData.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
            {getFieldError("assigneeId") && (
              <p className="text-[10px] text-[var(--danger)] mt-1">
                {getFieldError("assigneeId")}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="field-risk"
              className="block text-xs font-medium text-[var(--muted)] mb-1"
            >
              {DICT.taskDetails.riskLabel}
            </label>
            <select
              id="field-risk"
              value={draft.riskLevel}
              onChange={(e) => handleFieldChange("riskLevel", e.target.value)}
              onBlur={() => handleFieldBlur("riskLevel")}
              className={inputClass("riskLevel")}
              disabled={form.isSubmitting}
            >
              {riskLevels.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tags */}
        <div>
          <label
            htmlFor="field-tags"
            className="block text-xs font-medium text-[var(--muted)] mb-1"
          >
            {DICT.taskDetails.tagsLabel}
          </label>
          <input
            id="field-tags"
            type="text"
            value={Array.isArray(draft.tags) ? draft.tags.join(", ") : String(draft.tags || "")}
            onChange={(e) => handleFieldChange("tags", e.target.value)}
            onBlur={() => handleFieldBlur("tags")}
            className={inputClass("tags")}
            disabled={form.isSubmitting}
          />
          {getFieldError("tags") && (
            <p className="text-[10px] text-[var(--danger)] mt-1">{getFieldError("tags")}</p>
          )}
        </div>

        {/* Due Date + Progress + Estimate */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="field-dueDate"
              className="block text-xs font-medium text-[var(--muted)] mb-1"
            >
              {DICT.taskDetails.dueDateLabel}
            </label>
            <input
              id="field-dueDate"
              type="date"
              value={draft.dueDate}
              onChange={(e) => handleFieldChange("dueDate", e.target.value)}
              onBlur={() => handleFieldBlur("dueDate")}
              className={inputClass("dueDate")}
              disabled={form.isSubmitting}
            />
            {getFieldError("dueDate") && (
              <p className="text-[10px] text-[var(--danger)] mt-1">
                {getFieldError("dueDate")}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="field-progress"
              className="block text-xs font-medium text-[var(--muted)] mb-1"
            >
              {DICT.taskDetails.progressLabel}
            </label>
            <input
              id="field-progress"
              type="number"
              min={0}
              max={100}
              value={draft.progress}
              onChange={(e) =>
                handleFieldChange("progress", Number(e.target.value))
              }
              onBlur={() => handleFieldBlur("progress")}
              className={inputClass("progress")}
              disabled={form.isSubmitting}
            />
            {getFieldError("progress") && (
              <p className="text-[10px] text-[var(--danger)] mt-1">
                {getFieldError("progress")}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="field-estimate"
              className="block text-xs font-medium text-[var(--muted)] mb-1"
            >
              {DICT.taskDetails.estimateLabel}
            </label>
            <input
              id="field-estimate"
              type="number"
              min={0}
              max={200}
              value={draft.estimateHours}
              onChange={(e) =>
                handleFieldChange("estimateHours", Number(e.target.value))
              }
              onBlur={() => handleFieldBlur("estimateHours")}
              className={inputClass("estimateHours")}
              disabled={form.isSubmitting}
            />
            {getFieldError("estimateHours") && (
              <p className="text-[10px] text-[var(--danger)] mt-1">
                {getFieldError("estimateHours")}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-[var(--border)]">
        <button
          onClick={handleDelete}
          className="px-3 py-1.5 rounded-lg border border-[var(--danger)] text-[var(--danger)] text-xs font-medium hover:bg-[var(--danger)] hover:text-white transition-colors"
          disabled={form.isSubmitting}
        >
          {DICT.taskDetails.deleteTask}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCancel}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] text-xs font-medium hover:bg-[var(--surface-soft)] transition-colors"
            disabled={!form.isDirty && !form.isSubmitting}
          >
            {DICT.taskDetails.cancel}
          </button>
          <button
            onClick={handleSubmit}
            disabled={
              !form.isDirty || form.isSubmitting || (hasErrors && Object.values(form.touchedFields || {}).some(Boolean))
            }
            className={`px-4 py-1.5 rounded-lg text-white text-xs font-medium transition-opacity ${
              form.isDirty && !form.isSubmitting
                ? "bg-[var(--accent)] hover:opacity-90"
                : "bg-[var(--muted)] opacity-50 cursor-not-allowed"
            }`}
          >
            {form.isSubmitting ? DICT.taskDetails.saving : DICT.taskDetails.saveChanges}
          </button>
        </div>
      </div>
    </div>
  );
}
