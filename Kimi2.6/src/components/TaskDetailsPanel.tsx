import { motion } from "framer-motion";
import { TaskFormField } from "../types";
import { members, statuses, priorities, riskLevels } from "../data";
import { validateTaskDraft, normalizeTaskDraft } from "../validation";
import { i18n } from "../i18n";
import { useAppContext } from "../App";
import EmptyState from "./EmptyState";

export default function TaskDetailsPanel() {
  const { state, dispatch } = useAppContext();
  const form = state.form;
  const draft = form.draftTask;

  const handleChange = (field: TaskFormField, value: unknown) => {
    dispatch({ type: "editDraftField", payload: { field, value } });
  };

  const handleBlur = (field: TaskFormField) => {
    dispatch({ type: "touchDraftField", payload: { field } });
    dispatch({ type: "validateDraft" });
  };

  const handleSave = () => {
    dispatch({ type: "submitDraftStart" });
    const currentDraft = state.form.draftTask;
    if (!currentDraft) return;
    // Reducer handles validation inside submitDraftStart
    // We need to check if there are errors after that action
    // Since reducer is synchronous, we can read next state... but dispatch doesn't return it.
    // Instead, we re-validate here directly before dispatching success.
    // Wait, the reducer already validates inside submitDraftStart. We need to trust that.
    // Let's check if the reducer left fieldErrors empty after submitDraftStart.
    // Actually, in the reducer, submitDraftStart returns immediately with errors if any.
    // If no errors, isSubmitting is set to true.
    // We need to dispatch submitDraftSuccess if validation passed.
    // But we can't know from the outside if validation passed because reducer runs synchronously.
    // Solution: in the reducer, if validation fails, set isSubmitting to false and return.
    // If validation passes, set isSubmitting to true. Then in the component, we dispatch submitDraftStart,
    // and immediately after, if isSubmitting became true, we dispatch submitDraftSuccess.
    // Wait, that's not how useReducer works. We need a different approach.
    // Better approach: handle validation in the component for the success path.

    // Re-validate here
    const normalized = normalizeTaskDraft(currentDraft);
    const errors = validateTaskDraft(normalized, state.members);
    if (Object.keys(errors).length > 0) {
      dispatch({ type: "submitDraftStart" }); // this will set errors in reducer
      return;
    }
    dispatch({ type: "submitDraftSuccess", payload: normalized });
    dispatch({
      type: "addLog",
      payload: {
        id: `l-${Date.now()}`,
        type: "update",
        message: "Updated task",
        taskTitle: normalized.title,
        timestamp: new Date().toISOString(),
      },
    });
  };

  const handleCancel = () => {
    if (form.isDirty) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: i18n.confirmDialog.discardTitle,
          message: i18n.confirmDialog.discardMessage,
        },
      });
      return;
    }
    dispatch({ type: "cancelDraft" });
  };

  const handleReset = () => {
    dispatch({ type: "resetDraft" });
  };

  const showError = (field: TaskFormField) => {
    return (form.touchedFields[field] || form.isSubmitting) && form.fieldErrors[field];
  };

  if (!draft) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm h-full min-h-[20rem]">
        <EmptyState title={i18n.taskDetails.noTaskSelected} description="Click a task card to edit" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold">
          {draft.id.startsWith("t") && parseInt(draft.id.slice(1), 10) > 10
            ? i18n.taskDetails.newTaskTitle
            : i18n.taskDetails.title}
        </h2>
        {form.isDirty && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--warning)]/10 text-[var(--warning)]">
            Unsaved
          </span>
        )}
      </div>

      <div className="space-y-3">
        <Field label={i18n.taskDetails.title} error={showError("title")}>
          <input
            value={draft.title}
            onChange={(e) => handleChange("title", e.target.value)}
            onBlur={() => handleBlur("title")}
            className="w-full"
          />
        </Field>

        <Field label={i18n.taskDetails.description} error={showError("description")}>
          <textarea
            value={draft.description}
            onChange={(e) => handleChange("description", e.target.value)}
            onBlur={() => handleBlur("description")}
            rows={3}
            className="w-full resize-none"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={i18n.taskDetails.status} error={showError("status")}>
            <select
              value={draft.status}
              onChange={(e) => handleChange("status", e.target.value)}
              onBlur={() => handleBlur("status")}
              className="w-full"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>

          <Field label={i18n.taskDetails.priority} error={showError("priority")}>
            <select
              value={draft.priority}
              onChange={(e) => handleChange("priority", e.target.value)}
              onBlur={() => handleBlur("priority")}
              className="w-full"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label={i18n.taskDetails.assignee} error={showError("assigneeId")}>
          <select
            value={draft.assigneeId}
            onChange={(e) => handleChange("assigneeId", e.target.value)}
            onBlur={() => handleBlur("assigneeId")}
            className="w-full"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
            ))}
          </select>
        </Field>

        <Field label={i18n.taskDetails.tags} error={showError("tags")}>
          <input
            value={draft.tags.join(", ")}
            onChange={(e) =>
              handleChange(
                "tags",
                e.target.value.split(",").map((t) => t.trim())
              )
            }
            onBlur={() => handleBlur("tags")}
            placeholder="tag1, tag2, tag3"
            className="w-full"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={i18n.taskDetails.dueDate} error={showError("dueDate")}>
            <input
              type="date"
              value={draft.dueDate}
              onChange={(e) => handleChange("dueDate", e.target.value)}
              onBlur={() => handleBlur("dueDate")}
              className="w-full"
            />
          </Field>

          <Field label={i18n.taskDetails.estimateHours} error={showError("estimateHours")}>
            <input
              type="number"
              min={0}
              max={200}
              value={draft.estimateHours}
              onChange={(e) => handleChange("estimateHours", Number(e.target.value))}
              onBlur={() => handleBlur("estimateHours")}
              className="w-full"
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label={i18n.taskDetails.progress} error={showError("progress")}>
            <input
              type="number"
              min={0}
              max={100}
              value={draft.progress}
              onChange={(e) => handleChange("progress", Number(e.target.value))}
              onBlur={() => handleBlur("progress")}
              className="w-full"
            />
          </Field>

          <Field label={i18n.taskDetails.riskLevel} error={showError("riskLevel")}>
            <select
              value={draft.riskLevel}
              onChange={(e) => handleChange("riskLevel", e.target.value)}
              onBlur={() => handleBlur("riskLevel")}
              className="w-full"
            >
              {riskLevels.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="pt-2 flex items-center gap-2">
          <button
            className="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 disabled:opacity-50"
            onClick={handleSave}
            disabled={!form.isDirty || form.isSubmitting}
          >
            {form.isSubmitting ? "Saving..." : i18n.buttons.saveChanges}
          </button>
          <button
            className="px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:opacity-50"
            onClick={handleCancel}
          >
            {i18n.buttons.cancel}
          </button>
          <button
            className="px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:opacity-50"
            onClick={handleReset}
            disabled={!form.isDirty}
          >
            Reset
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | false;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[var(--muted)] mb-1">{label}</label>
      {children}
      {error && <p className="text-[11px] text-[var(--danger)] mt-1">{error}</p>}
    </div>
  );
}
