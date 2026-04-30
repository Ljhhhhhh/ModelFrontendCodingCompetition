import { motion, useReducedMotion } from "framer-motion";
import { useCommandCenter } from "../appContext";
import type { Task } from "../types";

type TaskCardProps = {
  task: Task;
};

function toneClass(value: string): string {
  switch (value) {
    case "Urgent":
    case "Blocked":
      return "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]";
    case "High":
    case "At Risk":
      return "border-amber-500/50 bg-amber-500/10 text-[var(--warning)]";
    case "Done":
    case "Normal":
      return "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]";
    default:
      return "border-[var(--border)] bg-[var(--surface-soft)] text-[var(--muted)]";
  }
}

export function TaskCard({ task }: TaskCardProps) {
  const { state, actions } = useCommandCenter();
  const reduceMotion = useReducedMotion();
  const selected = state.selectedTaskId === task.id;
  const assignee = state.members.find((member) => member.id === task.assigneeId);

  return (
    <motion.button
      type="button"
      layout={!reduceMotion}
      whileHover={reduceMotion ? undefined : { y: -2 }}
      whileTap={reduceMotion ? undefined : { scale: 0.99 }}
      aria-pressed={selected}
      onClick={() => actions.requestSelectTask(task.id)}
      className={`w-full rounded-lg border bg-[var(--surface-strong)] p-3 text-left shadow-sm transition-colors ${
        selected ? "border-[var(--accent)] ring-2 ring-[var(--accent-soft)]" : "border-[var(--border)] hover:border-[var(--accent)]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold leading-5 text-[var(--text)]">{task.title}</h4>
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${toneClass(task.priority)}`}>{task.priority}</span>
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--muted)]">{task.description || "No description"}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${toneClass(task.riskLevel)}`}>{task.riskLevel}</span>
        {task.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2 py-0.5 text-[11px] text-[var(--muted)]">
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-[var(--muted)]">
        <span>{assignee ? assignee.name : "Unassigned"}</span>
        <span>{task.dueDate}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-soft)]" aria-label={`Progress ${task.progress}%`}>
        <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${task.progress}%` }} />
      </div>
    </motion.button>
  );
}
