import { motion } from "framer-motion";
import { Task } from "../types";
import { useAppContext } from "../App";
import { members } from "../data";

interface TaskCardProps {
  task: Task;
}

const PRIORITY_COLORS: Record<string, string> = {
  Low: "bg-[var(--muted)]",
  Medium: "bg-[var(--accent)]",
  High: "bg-[var(--warning)]",
  Urgent: "bg-[var(--danger)]"
};

const RISK_COLORS: Record<string, string> = {
  Normal: "text-[var(--success)]",
  "At Risk": "text-[var(--warning)]",
  Blocked: "text-[var(--danger)]"
};

export default function TaskCard({ task }: TaskCardProps) {
  const { state, dispatch } = useAppContext();
  const isSelected = state.selectedTaskId === task.id;
  const assignee = members.find(m => m.id === task.assigneeId);

  const handleClick = () => {
    if (state.form.isDirty && state.selectedTaskId !== task.id) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: "Discard Changes",
          message: "You have unsaved changes. Are you sure you want to discard them?",
          targetId: task.id
        }
      });
    } else {
      dispatch({ type: "selectTask", payload: { id: task.id } });
    }
  };

  const isOverdue = task.dueDate < "2026-01-15" && task.status !== "Done";

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      className={`card p-3 cursor-pointer transition-all duration-200 ${
        isSelected ? "ring-2 ring-[var(--accent)]" : ""
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm text-[var(--text)] line-clamp-2">{task.title}</h4>
        <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${PRIORITY_COLORS[task.priority]}`} />
      </div>

      <div className="flex items-center gap-2 mb-2 text-xs">
        <span className={`${RISK_COLORS[task.riskLevel]}`}>{task.riskLevel}</span>
        {assignee && (
          <>
            <span className="text-[var(--muted)]">•</span>
            <span className="text-[var(--muted)]">{assignee.name.split(" ")[0]}</span>
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {task.tags.slice(0, 3).map(tag => (
          <span
            key={tag}
            className="text-xs px-2 py-0.5 rounded-full bg-[var(--surface-soft)] text-[var(--muted)]"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mb-2">
        <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1">
          <span>{task.progress}%</span>
        </div>
        <div className="h-1.5 bg-[var(--surface-soft)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      </div>

      <p className={`text-xs ${isOverdue ? "text-[var(--danger)]" : "text-[var(--muted)]"}`}>
        Due: {task.dueDate}
      </p>
    </motion.div>
  );
}