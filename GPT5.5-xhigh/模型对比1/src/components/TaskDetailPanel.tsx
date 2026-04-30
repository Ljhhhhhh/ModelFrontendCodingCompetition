import { useEffect, useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { PRIORITIES, RISK_LEVELS, TASK_STATUSES, type Member, type Priority, type RiskLevel, type Task, type TaskStatus } from "../types";

interface TaskDetailPanelProps {
  task: Task | null;
  members: Member[];
  onUpdate: (taskId: string, patch: Partial<Task>) => void;
  onDelete: (task: Task) => void;
  onCommit: (task: Task) => void;
  onClear: () => void;
}

export function TaskDetailPanel({
  task,
  members,
  onUpdate,
  onDelete,
  onCommit,
  onClear
}: TaskDetailPanelProps) {
  const [draft, setDraft] = useState<Task | null>(task);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(task);
    setError(null);
  }, [task]);

  if (!task || !draft) {
    return (
      <aside className="detail-panel" aria-label="Task detail panel">
        <div className="empty-state compact">
          <strong>No task selected</strong>
          <p>Select a card on the board to edit details, risk, progress, owner, and timing.</p>
        </div>
      </aside>
    );
  }

  const updateDraft = (patch: Partial<Task>, shouldPersist = true) => {
    const nextDraft = { ...draft, ...patch };
    setDraft(nextDraft);
    if (shouldPersist) {
      onUpdate(task.id, patch);
    }
  };

  return (
    <aside className="detail-panel" aria-label="Task detail panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Details</p>
          <h2>Edit task</h2>
        </div>
        <button className="icon-only" type="button" onClick={onClear} aria-label="Clear selected task">
          <X size={17} />
        </button>
      </div>

      <div className="form-grid">
        <label className="form-field full">
          <span>Title</span>
          <input
            value={draft.title}
            onChange={(event) => {
              const title = event.target.value;
              updateDraft({ title }, false);
              if (!title.trim()) {
                setError("标题不能为空。");
                return;
              }
              setError(null);
              onUpdate(task.id, { title });
            }}
          />
        </label>

        <label className="form-field full">
          <span>Description</span>
          <textarea
            value={draft.description}
            rows={4}
            onChange={(event) => updateDraft({ description: event.target.value })}
          />
        </label>

        <label className="form-field">
          <span>Status</span>
          <select
            value={draft.status}
            onChange={(event) => updateDraft({ status: event.target.value as TaskStatus })}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Priority</span>
          <select
            value={draft.priority}
            onChange={(event) => updateDraft({ priority: event.target.value as Priority })}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Owner</span>
          <select
            value={draft.assigneeId}
            onChange={(event) => updateDraft({ assigneeId: event.target.value })}
          >
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Risk</span>
          <select
            value={draft.riskLevel}
            onChange={(event) => updateDraft({ riskLevel: event.target.value as RiskLevel })}
          >
            {RISK_LEVELS.map((risk) => (
              <option key={risk} value={risk}>
                {risk}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Due date</span>
          <input type="date" value={draft.dueDate} onChange={(event) => updateDraft({ dueDate: event.target.value })} />
        </label>

        <label className="form-field">
          <span>Estimate hours</span>
          <input
            type="number"
            min="0"
            value={draft.estimateHours}
            onChange={(event) => updateDraft({ estimateHours: Number(event.target.value) })}
          />
        </label>

        <label className="form-field full">
          <span>Progress: {draft.progress}%</span>
          <input
            type="range"
            min="0"
            max="100"
            value={draft.progress}
            onChange={(event) => updateDraft({ progress: Number(event.target.value) })}
          />
        </label>

        <label className="form-field full">
          <span>Tags</span>
          <input
            value={draft.tags.join(", ")}
            onChange={(event) =>
              updateDraft({
                tags: event.target.value
                  .split(",")
                  .map((tag) => tag.trim().toLowerCase())
                  .filter(Boolean)
              })
            }
          />
        </label>
      </div>

      {error ? <p className="form-error" role="alert">{error}</p> : null}

      <div className="detail-actions">
        <button className="icon-button" type="button" onClick={() => onCommit(task)} disabled={Boolean(error)}>
          <Check size={16} />
          <span>Save edits</span>
        </button>
        <button className="icon-button danger" type="button" onClick={() => onDelete(task)}>
          <Trash2 size={16} />
          <span>Delete</span>
        </button>
      </div>
    </aside>
  );
}
