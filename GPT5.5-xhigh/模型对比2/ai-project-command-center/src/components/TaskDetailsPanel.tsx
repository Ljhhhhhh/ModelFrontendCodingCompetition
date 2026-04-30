import { members, priorities, riskLevels, statuses } from "../data";
import { copy } from "../i18n";
import { useCommandCenter } from "../appContext";
import type { TaskFormField } from "../types";
import { EmptyState } from "./EmptyState";

const inputClass =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--surface-strong)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]";

const errorClass = "mt-1 text-xs font-medium text-[var(--danger)]";

export function TaskDetailsPanel() {
  const { state, dispatch, actions } = useCommandCenter();
  const draft = state.form.draftTask;

  if (!draft) {
    return (
      <aside className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <EmptyState title={copy.details.noSelectionTitle} body={copy.details.noSelectionBody} />
      </aside>
    );
  }

  const showError = (field: TaskFormField) => Boolean(state.form.touchedFields[field] && state.form.fieldErrors[field]);
  const error = (field: TaskFormField) => (showError(field) ? state.form.fieldErrors[field] : null);
  const touch = (field: TaskFormField) => dispatch({ type: "touchDraftField", payload: { field } });
  const edit = (field: TaskFormField, value: unknown) => dispatch({ type: "editDraftField", payload: { field, value } });

  return (
    <aside className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label={copy.details.title}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text)]">{copy.details.title}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{state.form.isDirty ? "Unsaved changes" : "Draft matches saved task"}</p>
        </div>
        <button
          type="button"
          onClick={() => actions.requestDeleteTask(draft.id)}
          className="rounded-lg border border-[var(--danger)] px-3 py-2 text-sm font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
        >
          {copy.details.delete}
        </button>
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void actions.submitDraft();
        }}
      >
        <label className="block text-sm font-medium text-[var(--text)]">
          Title
          <input
            data-field="title"
            value={draft.title}
            onChange={(event) => edit("title", event.target.value)}
            onBlur={() => touch("title")}
            aria-invalid={showError("title")}
            className={`${inputClass} mt-1`}
          />
          {error("title") ? <span className={errorClass}>{error("title")}</span> : null}
        </label>

        <label className="block text-sm font-medium text-[var(--text)]">
          {copy.details.description}
          <textarea
            data-field="description"
            value={draft.description}
            rows={4}
            onChange={(event) => edit("description", event.target.value)}
            onBlur={() => touch("description")}
            aria-invalid={showError("description")}
            className={`${inputClass} mt-1 resize-none`}
          />
          {error("description") ? <span className={errorClass}>{error("description")}</span> : null}
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium text-[var(--text)]">
            {copy.details.status}
            <select
              data-field="status"
              value={draft.status}
              onChange={(event) => edit("status", event.target.value)}
              onBlur={() => touch("status")}
              className={`${inputClass} mt-1`}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {error("status") ? <span className={errorClass}>{error("status")}</span> : null}
          </label>

          <label className="block text-sm font-medium text-[var(--text)]">
            {copy.details.priority}
            <select
              data-field="priority"
              value={draft.priority}
              onChange={(event) => edit("priority", event.target.value)}
              onBlur={() => touch("priority")}
              className={`${inputClass} mt-1`}
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
            {error("priority") ? <span className={errorClass}>{error("priority")}</span> : null}
          </label>
        </div>

        <label className="block text-sm font-medium text-[var(--text)]">
          {copy.details.assignee}
          <select
            data-field="assigneeId"
            value={draft.assigneeId}
            onChange={(event) => edit("assigneeId", event.target.value)}
            onBlur={() => touch("assigneeId")}
            aria-invalid={showError("assigneeId")}
            className={`${inputClass} mt-1`}
          >
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} - {member.role}
              </option>
            ))}
          </select>
          {error("assigneeId") ? <span className={errorClass}>{error("assigneeId")}</span> : null}
        </label>

        <label className="block text-sm font-medium text-[var(--text)]">
          {copy.details.tags}
          <input
            data-field="tags"
            value={draft.tags.join(", ")}
            onChange={(event) => edit("tags", event.target.value)}
            onBlur={() => touch("tags")}
            aria-invalid={showError("tags")}
            placeholder="frontend, ai"
            className={`${inputClass} mt-1`}
          />
          {error("tags") ? <span className={errorClass}>{error("tags")}</span> : null}
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium text-[var(--text)]">
            {copy.details.dueDate}
            <input
              data-field="dueDate"
              type="date"
              value={draft.dueDate}
              onChange={(event) => edit("dueDate", event.target.value)}
              onBlur={() => touch("dueDate")}
              aria-invalid={showError("dueDate")}
              className={`${inputClass} mt-1`}
            />
            {error("dueDate") ? <span className={errorClass}>{error("dueDate")}</span> : null}
          </label>

          <label className="block text-sm font-medium text-[var(--text)]">
            {copy.details.estimateHours}
            <input
              data-field="estimateHours"
              type="number"
              value={Number.isFinite(draft.estimateHours) ? draft.estimateHours : ""}
              onChange={(event) => edit("estimateHours", event.target.value)}
              onBlur={() => touch("estimateHours")}
              aria-invalid={showError("estimateHours")}
              className={`${inputClass} mt-1`}
            />
            {error("estimateHours") ? <span className={errorClass}>{error("estimateHours")}</span> : null}
          </label>
        </div>

        <label className="block text-sm font-medium text-[var(--text)]">
          {copy.details.progress}: {draft.progress}%
          <div className="mt-1 flex items-center gap-3">
            <input
              data-field="progress"
              type="range"
              min={0}
              max={100}
              value={Number.isFinite(draft.progress) ? Math.min(Math.max(draft.progress, 0), 100) : 0}
              onChange={(event) => edit("progress", event.target.value)}
              onBlur={() => touch("progress")}
              className="w-full accent-[var(--accent)]"
            />
            <input
              type="number"
              value={Number.isFinite(draft.progress) ? draft.progress : ""}
              onChange={(event) => edit("progress", event.target.value)}
              onBlur={() => touch("progress")}
              aria-invalid={showError("progress")}
              className={`${inputClass} w-24`}
            />
          </div>
          {error("progress") ? <span className={errorClass}>{error("progress")}</span> : null}
        </label>

        <label className="block text-sm font-medium text-[var(--text)]">
          {copy.details.riskLevel}
          <select
            data-field="riskLevel"
            value={draft.riskLevel}
            onChange={(event) => edit("riskLevel", event.target.value)}
            onBlur={() => touch("riskLevel")}
            className={`${inputClass} mt-1`}
          >
            {riskLevels.map((risk) => (
              <option key={risk} value={risk}>
                {risk}
              </option>
            ))}
          </select>
          {error("riskLevel") ? <span className={errorClass}>{error("riskLevel")}</span> : null}
        </label>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="submit"
            disabled={!state.form.isDirty || state.form.isSubmitting}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {state.form.isSubmitting ? copy.details.submitting : copy.details.saveChanges}
          </button>
          <button
            type="button"
            disabled={!state.form.isDirty || state.form.isSubmitting}
            onClick={actions.cancelDraft}
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {copy.details.cancel}
          </button>
          <button
            type="button"
            disabled={!state.form.isDirty || state.form.isSubmitting}
            onClick={() => dispatch({ type: "resetDraft" })}
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {copy.details.resetForm}
          </button>
        </div>
      </form>
    </aside>
  );
}
