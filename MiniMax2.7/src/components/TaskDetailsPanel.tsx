import { useAppContext } from "../App";
import { i18n } from "../i18n";
import { TASK_STATUSES, PRIORITIES, RISK_LEVELS, TaskFormField } from "../types";
import { validateTaskDraft, normalizeTaskDraft } from "../validation";
import { motion } from "framer-motion";

export default function TaskDetailsPanel() {
  const { state, dispatch } = useAppContext();
  const { form } = state;

  if (!form.draftTask) {
    return (
      <div className="card p-6 h-full flex items-center justify-center">
        <p className="text-[var(--muted)] text-center">
          Select a task to view details
        </p>
      </div>
    );
  }

  const draft = form.draftTask;
  const errors = form.fieldErrors;
  const touched = form.touchedFields;

  const handleFieldChange = (field: TaskFormField, value: unknown) => {
    dispatch({ type: "editDraftField", payload: { field, value } });
  };

  const handleBlur = (field: TaskFormField) => {
    dispatch({ type: "touchDraftField", payload: { field } });
  };

  const handleSave = () => {
    dispatch({ type: "submitDraftStart" });
    const normalized = normalizeTaskDraft(draft);
    const fieldErrors = validateTaskDraft(normalized, state.members);

    if (Object.keys(fieldErrors).length > 0) {
      dispatch({
        type: "submitDraftError",
        payload: Object.values(fieldErrors)[0] || "Validation failed"
      });
      dispatch({ type: "validateDraft" });
      return;
    }

    dispatch({ type: "submitDraftSuccess", payload: normalized });
  };

  const handleCancel = () => {
    if (form.isDirty) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: i18n.confirm.discardTitle,
          message: i18n.confirm.discardMessage
        }
      });
    } else {
      dispatch({ type: "cancelDraft" });
    }
  };

  const handleDelete = () => {
    dispatch({
      type: "showConfirmDialog",
      payload: {
        type: "delete",
        title: i18n.confirm.deleteTitle,
        message: i18n.confirm.deleteMessage,
        targetId: draft.id
      }
    });
  };

  const handleResetField = () => {
    dispatch({ type: "resetDraft" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="card p-4 h-full overflow-auto"
    >
      <h2 className="text-lg font-semibold text-[var(--text)] mb-4">
        {form.originalTaskId ? i18n.taskDetails.title : i18n.taskDetails.newTask}
      </h2>

      <div className="space-y-4">
        <div>
          <label className="label">{i18n.taskDetails.titleLabel}</label>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => handleFieldChange("title", e.target.value)}
            onBlur={() => handleBlur("title")}
            className={`input ${touched.title && errors.title ? "border-[var(--danger)]" : ""}`}
          />
          {touched.title && errors.title && (
            <p className="text-xs text-[var(--danger)] mt-1">{errors.title}</p>
          )}
        </div>

        <div>
          <label className="label">{i18n.taskDetails.descriptionLabel}</label>
          <textarea
            value={draft.description}
            onChange={(e) => handleFieldChange("description", e.target.value)}
            onBlur={() => handleBlur("description")}
            rows={3}
            className={`input resize-none ${touched.description && errors.description ? "border-[var(--danger)]" : ""}`}
          />
          {touched.description && errors.description && (
            <p className="text-xs text-[var(--danger)] mt-1">{errors.description}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">{i18n.taskDetails.statusLabel}</label>
            <select
              value={draft.status}
              onChange={(e) => handleFieldChange("status", e.target.value)}
              className="select"
            >
              {TASK_STATUSES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">{i18n.taskDetails.priorityLabel}</label>
            <select
              value={draft.priority}
              onChange={(e) => handleFieldChange("priority", e.target.value)}
              className="select"
            >
              {PRIORITIES.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">{i18n.taskDetails.assigneeLabel}</label>
            <select
              value={draft.assigneeId}
              onChange={(e) => handleFieldChange("assigneeId", e.target.value)}
              onBlur={() => handleBlur("assigneeId")}
              className={`select ${touched.assigneeId && errors.assigneeId ? "border-[var(--danger)]" : ""}`}
            >
              {state.members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            {touched.assigneeId && errors.assigneeId && (
              <p className="text-xs text-[var(--danger)] mt-1">{errors.assigneeId}</p>
            )}
          </div>

          <div>
            <label className="label">{i18n.taskDetails.riskLevelLabel}</label>
            <select
              value={draft.riskLevel}
              onChange={(e) => handleFieldChange("riskLevel", e.target.value)}
              className="select"
            >
              {RISK_LEVELS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">{i18n.taskDetails.tagsLabel}</label>
          <input
            type="text"
            value={draft.tags.join(", ")}
            onChange={(e) => {
              const tags = e.target.value.split(",").map(t => t.trim()).filter(t => t);
              handleFieldChange("tags", tags);
            }}
            onBlur={() => handleBlur("tags")}
            placeholder="tag1, tag2, tag3"
            className={`input ${touched.tags && errors.tags ? "border-[var(--danger)]" : ""}`}
          />
          {touched.tags && errors.tags && (
            <p className="text-xs text-[var(--danger)] mt-1">{errors.tags}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">{i18n.taskDetails.dueDateLabel}</label>
            <input
              type="date"
              value={draft.dueDate}
              onChange={(e) => handleFieldChange("dueDate", e.target.value)}
              onBlur={() => handleBlur("dueDate")}
              className={`input ${touched.dueDate && errors.dueDate ? "border-[var(--danger)]" : ""}`}
            />
            {touched.dueDate && errors.dueDate && (
              <p className="text-xs text-[var(--danger)] mt-1">{errors.dueDate}</p>
            )}
          </div>

          <div>
            <label className="label">{i18n.taskDetails.estimateHoursLabel}</label>
            <input
              type="number"
              min="0"
              max="200"
              value={draft.estimateHours}
              onChange={(e) => handleFieldChange("estimateHours", Number(e.target.value))}
              onBlur={() => handleBlur("estimateHours")}
              className={`input ${touched.estimateHours && errors.estimateHours ? "border-[var(--danger)]" : ""}`}
            />
            {touched.estimateHours && errors.estimateHours && (
              <p className="text-xs text-[var(--danger)] mt-1">{errors.estimateHours}</p>
            )}
          </div>
        </div>

        <div>
          <label className="label">{i18n.taskDetails.progressLabel} ({draft.progress}%)</label>
          <input
            type="range"
            min="0"
            max="100"
            value={draft.progress}
            onChange={(e) => handleFieldChange("progress", Number(e.target.value))}
            onBlur={() => handleBlur("progress")}
            className={`w-full ${touched.progress && errors.progress ? "accent-[var(--danger)]" : "accent-[var(--accent)]"}`}
          />
          {touched.progress && errors.progress && (
            <p className="text-xs text-[var(--danger)] mt-1">{errors.progress}</p>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-4 border-t border-[var(--border)]">
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!form.isDirty || form.isSubmitting}
              className="btn btn-primary flex-1"
            >
              {form.isSubmitting ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                i18n.taskDetails.saveChanges
              )}
            </button>
            <button
              onClick={handleCancel}
              className="btn btn-secondary"
            >
              {i18n.taskDetails.cancel}
            </button>
          </div>

          <div className="flex gap-2">
            {form.originalTaskId && (
              <>
                <button
                  onClick={handleResetField}
                  className="btn btn-secondary text-sm"
                >
                  {i18n.taskDetails.reset}
                </button>
                <button
                  onClick={handleDelete}
                  className="btn btn-danger text-sm ml-auto"
                >
                  {i18n.taskDetails.delete}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}