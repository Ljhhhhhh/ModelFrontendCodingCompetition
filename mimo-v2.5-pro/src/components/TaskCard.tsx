import React from "react";
import { motion } from "framer-motion";
import type { Task, Member } from "../types";

type Props = {
  task: Task;
  member: Member | undefined;
  isSelected: boolean;
  onClick: () => void;
};

const priorityColor: Record<string, string> = {
  Low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  Medium: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  High: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Urgent: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

const riskColor: Record<string, string> = {
  Normal: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  "At Risk": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Blocked: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export default function TaskCard({ task, member, isSelected, onClick }: Props) {
  const isOverdue = new Date(task.dueDate) < new Date("2026-01-15") && task.status !== "Done";

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
        isSelected
          ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-md"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/50"
      }`}
      role="button"
      tabIndex={0}
      aria-label={`${task.title} - ${task.priority} priority`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <h4 className="text-sm font-medium text-[var(--text)] mb-2 line-clamp-2">
        {task.title}
      </h4>

      <div className="flex flex-wrap gap-1.5 mb-2">
        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${priorityColor[task.priority]}`}>
          {task.priority}
        </span>
        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${riskColor[task.riskLevel]}`}>
          {task.riskLevel}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-2">
        {task.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="px-1.5 py-0.5 rounded text-[10px] bg-[var(--surface-soft)] text-[var(--muted)]"
          >
            {tag}
          </span>
        ))}
        {task.tags.length > 3 && (
          <span className="px-1.5 py-0.5 rounded text-[10px] text-[var(--muted)]">
            +{task.tags.length - 3}
          </span>
        )}
      </div>

      <div className="w-full h-1.5 rounded-full bg-[var(--surface-soft)] mb-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${task.progress}%`,
            backgroundColor:
              task.progress === 100
                ? "var(--success)"
                : task.progress > 50
                ? "var(--accent)"
                : "var(--warning)",
          }}
        />
      </div>

      <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded-full bg-[var(--surface-soft)] flex items-center justify-center text-[8px] font-bold text-[var(--text)]">
            {member?.name?.charAt(0) || "?"}
          </div>
          <span>{member?.name || "Unassigned"}</span>
        </div>
        <span className={isOverdue ? "text-[var(--danger)]" : ""}>
          {task.dueDate}
        </span>
      </div>
    </motion.div>
  );
}
