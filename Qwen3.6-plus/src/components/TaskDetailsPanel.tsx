import React, { useContext, useEffect, useRef } from "react";
import { TaskFormField, TaskStatus, Priority, RiskLevel } from "../types";
import { i18n } from "../i18n";
import { AppContext } from "../App";
import { members } from "../data";
import { motion } from "framer-motion";

interface TaskDetailsPanelProps {
  onSubmitDraft: () => void;
  onCancelDraft: () => void;
  onDeleteTask: (id: string) => void;
}

const statuses: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Review", "Done"];
const priorities: Priority[] = ["Low", "Medium", "High", "Urgent"];
const riskLevels: RiskLevel[] = ["Normal", "At Risk", "Blocked"];

export function TaskDetailsPanel({ onSubmitDraft, onCancelDraft, onDeleteTask }: TaskDetailsPanelProps) {
  const { state, dispatch } = useContext(AppContext);
  const { form, selectedTaskId } = state;
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (form.draftTask && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [form.draftTask?.id]);

  if (!form.draftTask) {
    return (
      <div className="rounded-2xl border p-6" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <h3 className="font-semibold mb-2" style={{ color: "var(--text)" }}>
          {i18n.taskDetails.title}
        </h3>
        <div className="text-sm text-center py-8" style={{ color: "var(--muted)" }}>
          <p>{i18n.taskDetails.noTaskSelected}</p>
          <p className="mt-2 text-xs">{i18n.taskDetails.selectTaskHint}</p>
        </div>
      </div>
    );
  }

  const inputClass = (field: TaskFormField) =>
    `w-full px-3 py-2 rounded-lg text-sm border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
      form.fieldErrors[field] && form.touchedFields[field] ? "border-[var(--danger)]" : ""
    }`;

  const labelClass = "block text-xs font-medium mb-1";

  const handleChange = (field: TaskFormField, value: unknown) => {
    dispatch({ type: "editDraftField", payload: { field, value } });
  };

  const handleBlur = (field: TaskFormField) => {
    dispatch({ type: "touchDraftField", payload: { field } });
  };

  const tagInputValue = form.draftTask.tags.join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border p-4"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold" style={{ color: "var(--text)" }}>
          {i18n.taskDetails.title}
        </h3>
        <button
          onClick={() => onDeleteTask(form.draftTask!.id)}
          className="text-xs px-2 py-1 rounded-lg font-medium"
          style={{ color: "var(--danger)", border: "1px solid var(--danger)" }}
        >
          Delete
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label htmlFor="task-title" className={labelClass} style={{ color: "var(--text)" }}>
            {i18n.taskDetails.labels.title}
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            type="text"
            value={form.draftTask.title}
            onChange={(e) => handleChange("title", e.target.value)}
            onBlur={() => handleBlur("title")}
            className={inputClass("title")}
            style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
          />
          {form.fieldErrors.title && form.touchedFields.title && (
            <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{form.fieldErrors.title}</p>
          )}
        </div>

        <div>
          <label htmlFor="task-desc" className={labelClass} style={{ color: "var(--text)" }}>
            {i18n.taskDetails.labels.description}
          </label>
          <textarea
            id="task-desc"
            rows={3}
            value={form.draftTask.description}
            onChange={(e) => handleChange("description", e.target.value)}
            onBlur={() => handleBlur("description")}
            className={inputClass("description")}
            style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
          />
          {form.fieldErrors.description && form.touchedFields.description && (
            <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{form.fieldErrors.description}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-status" className={labelClass} style={{ color: "var(--text)" }}>
              {i18n.taskDetails.labels.status}
            </label>
            <select
              id="task-status"
              value={form.draftTask.status}
              onChange={(e) => handleChange("status", e.target.value)}
              className={inputClass("status")}
              style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-priority" className={labelClass} style={{ color: "var(--text)" }}>
              {i18n.taskDetails.labels.priority}
            </label>
            <select
              id="task-priority"
              value={form.draftTask.priority}
              onChange={(e) => handleChange("priority", e.target.value)}
              className={inputClass("priority")}
              style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
            >
              {priorities.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="task-assignee" className={labelClass} style={{ color: "var(--text)" }}>
            {i18n.taskDetails.labels.assignee}
          </label>
          <select
            id="task-assignee"
            value={form.draftTask.assigneeId}
            onChange={(e) => handleChange("assigneeId", e.target.value)}
            className={inputClass("assigneeId")}
            style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
            ))}
          </select>
          {form.fieldErrors.assigneeId && form.touchedFields.assigneeId && (
            <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{form.fieldErrors.assigneeId}</p>
          )}
        </div>

        <div>
          <label htmlFor="task-tags" className={labelClass} style={{ color: "var(--text)" }}>
            {i18n.taskDetails.labels.tags}
          </label>
          <input
            id="task-tags"
            type="text"
            value={tagInputValue}
            onChange={(e) => handleChange("tags", e.target.value)}
            onBlur={() => handleBlur("tags")}
            className={inputClass("tags")}
            style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
            placeholder="Comma separated"
          />
          {form.fieldErrors.tags && form.touchedFields.tags && (
            <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{form.fieldErrors.tags}</p>
          )}
        </div>

        <div>
          <label htmlFor="task-due" className={labelClass} style={{ color: "var(--text)" }}>
            {i18n.taskDetails.labels.dueDate}
          </label>
          <input
            id="task-due"
            type="date"
            value={form.draftTask.dueDate}
            onChange={(e) => handleChange("dueDate", e.target.value)}
            onBlur={() => handleBlur("dueDate")}
            className={inputClass("dueDate")}
            style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
          />
          {form.fieldErrors.dueDate && form.touchedFields.dueDate && (
            <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{form.fieldErrors.dueDate}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="task-estimate" className={labelClass} style={{ color: "var(--text)" }}>
              {i18n.taskDetails.labels.estimateHours}
            </label>
            <input
              id="task-estimate"
              type="number"
              min={0}
              max={200}
              value={form.draftTask.estimateHours}
              onChange={(e) => handleChange("estimateHours", e.target.value)}
              onBlur={() => handleBlur("estimateHours")}
              className={inputClass("estimateHours")}
              style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
            />
            {form.fieldErrors.estimateHours && form.touchedFields.estimateHours && (
              <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{form.fieldErrors.estimateHours}</p>
            )}
          </div>

          <div>
            <label htmlFor="task-progress" className={labelClass} style={{ color: "var(--text)" }}>
              {i18n.taskDetails.labels.progress}
            </label>
            <input
              id="task-progress"
              type="number"
              min={0}
              max={100}
              value={form.draftTask.progress}
              onChange={(e) => handleChange("progress", e.target.value)}
              onBlur={() => handleBlur("progress")}
              className={inputClass("progress")}
              style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
            />
            {form.fieldErrors.progress && form.touchedFields.progress && (
              <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{form.fieldErrors.progress}</p>
            )}
          </div>

          <div>
            <label htmlFor="task-risk" className={labelClass} style={{ color: "var(--text)" }}>
              {i18n.taskDetails.labels.riskLevel}
            </label>
            <select
              id="task-risk"
              value={form.draftTask.riskLevel}
              onChange={(e) => handleChange("riskLevel", e.target.value)}
              className={inputClass("riskLevel")}
              style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
            >
              {riskLevels.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={onSubmitDraft}
            disabled={!form.isDirty || form.isSubmitting}
            className="flex-1 px-3 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: "var(--accent)" }}
          >
            {form.isSubmitting ? i18n.taskDetails.saving : i18n.taskDetails.saveChanges}
          </button>
          <button
            onClick={onCancelDraft}
            className="px-3 py-2 rounded-lg text-sm font-medium border transition-colors"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            {i18n.taskDetails.cancel}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
