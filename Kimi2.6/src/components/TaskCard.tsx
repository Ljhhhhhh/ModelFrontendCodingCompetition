import { motion } from "framer-motion";
import { Task } from "../types";
import { members } from "../data";

const priorityBadge: Record<Task["priority"], string> = {
  Low: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  High: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  Urgent: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
};

const riskBadge: Record<Task["riskLevel"], string> = {
  Normal: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  "At Risk": "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  Blocked: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
};

export default function TaskCard({
  task,
  onClick,
  onDelete,
  isSelected,
}: {
  task: Task;
  onClick: () => void;
  onDelete?: () => void;
  isSelected: boolean;
}) {
  const member = members.find((m) => m.id === task.assigneeId);

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={`rounded-xl border p-3 cursor-pointer transition-colors shadow-sm ${
        isSelected
          ? "border-[var(--accent)] bg-[var(--surface-soft)] ring-1 ring-[var(--accent)]"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold line-clamp-2 flex-1">{task.title}</h4>
        <div className="flex items-center gap-1 shrink-0">
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="w-5 h-5 rounded flex items-center justify-center text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10"
              aria-label="Delete task"
            >
              ×
            </button>
          )}
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${priorityBadge[task.priority]}`}>
            {task.priority}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-2">
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${riskBadge[task.riskLevel]}`}>
          {task.riskLevel}
        </span>
        {task.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-soft)] text-[var(--muted)] border border-[var(--border)]"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-3">
        <div className="h-1.5 rounded-full bg-[var(--surface-soft)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${task.progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[11px] text-[var(--muted)]">
          <span>{member?.name ?? "Unknown"}</span>
          <span>Due {task.dueDate}</span>
        </div>
      </div>
    </motion.div>
  );
}
