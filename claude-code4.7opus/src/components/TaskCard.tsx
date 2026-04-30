import { motion } from "framer-motion";
import type { Member, Task } from "../types";

type Props = {
  task: Task;
  assignee: Member | undefined;
  isSelected: boolean;
  onSelect: (id: string) => void;
};

const PRIORITY_DOT: Record<Task["priority"], string> = {
  Low: "var(--muted)",
  Medium: "var(--accent)",
  High: "var(--warn)",
  Urgent: "var(--danger)"
};

const RISK_BADGE: Record<Task["riskLevel"], string> = {
  Normal: "border-transparent bg-[var(--chip-bg)] text-[var(--muted)]",
  "At Risk": "border-[var(--warn)] text-[var(--warn)]",
  Blocked: "border-[var(--danger)] text-[var(--danger)]"
};

const RISK_SYMBOL: Record<Task["riskLevel"], string> = {
  Normal: "●",
  "At Risk": "▲",
  Blocked: "■"
};

export function TaskCard({ task, assignee, isSelected, onSelect }: Props) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(task.id)}
      layout
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      className={`group w-full rounded-xl border bg-[var(--surface)] p-3 text-left shadow-[var(--shadow)] transition-colors ${
        isSelected
          ? "border-[var(--accent)] ring-1 ring-[var(--accent)]"
          : "border-[var(--border)] hover:border-[var(--accent)]"
      }`}
      aria-pressed={isSelected}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: PRIORITY_DOT[task.priority] }}
          />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            {task.priority}
          </span>
        </div>
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${RISK_BADGE[task.riskLevel]}`}
          aria-label={`Risk: ${task.riskLevel}`}
        >
          {RISK_SYMBOL[task.riskLevel]} {task.riskLevel}
        </span>
      </div>

      <div className="mt-2 text-sm font-semibold leading-snug text-[var(--text)]">
        {task.title}
      </div>

      {task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[var(--chip-bg)] px-2 py-0.5 text-[10px] text-[var(--muted)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3">
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--chip-bg)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={task.progress}
          aria-label={`Progress ${task.progress}%`}
        >
          <div
            className="h-full rounded-full bg-[var(--accent)]"
            style={{ width: `${Math.max(0, Math.min(100, task.progress))}%` }}
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-[10px] text-[var(--muted)]">
          <span>{task.progress}%</span>
          <span>Due {task.dueDate}</span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--muted)]">
        <span>👤 {assignee?.name ?? "Unassigned"}</span>
        <span>{task.estimateHours}h</span>
      </div>
    </motion.button>
  );
}
