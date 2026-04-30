import { motion } from "framer-motion";
import type { Task } from "../types";

type TaskCardProps = {
  task: Task;
  memberName: string;
  isSelected: boolean;
  onClick: () => void;
};

const priorityColors: Record<string, string> = {
  Urgent: "bg-red-500",
  High: "bg-orange-500",
  Medium: "bg-blue-500",
  Low: "bg-gray-400",
};

const priorityTextColors: Record<string, string> = {
  Urgent: "text-red-600 dark:text-red-400",
  High: "text-orange-600 dark:text-orange-400",
  Medium: "text-blue-600 dark:text-blue-400",
  Low: "text-gray-500 dark:text-gray-400",
};

const riskBorderColors: Record<string, string> = {
  Blocked: "border-l-red-500",
  "At Risk": "border-l-amber-500",
  Normal: "border-l-transparent",
};

export default function TaskCard({ task, memberName, isSelected, onClick }: TaskCardProps) {
  const isOverdue = new Date(task.dueDate) < new Date("2026-01-15") && task.status !== "Done";

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3 cursor-pointer transition-shadow hover:shadow-md border-l-4 ${riskBorderColors[task.riskLevel]} ${
        isSelected ? "ring-2 ring-[var(--accent)] shadow-lg" : ""
      }`}
      role="button"
      tabIndex={0}
      aria-label={`Task: ${task.title}`}
      onKeyDown={(e) => {
        if (e.key === "Enter") onClick();
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-sm font-medium text-[var(--text)] leading-snug line-clamp-2">
          {task.title}
        </h4>
        <span
          className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded ${priorityTextColors[task.priority]} bg-[var(--surface-soft)]`}
        >
          {task.priority}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-2">
        {task.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--surface-soft)] text-[var(--muted)]"
          >
            {tag}
          </span>
        ))}
        {task.tags.length > 3 && (
          <span className="text-[10px] text-[var(--muted)]">
            +{task.tags.length - 3}
          </span>
        )}
      </div>

      <div className="mb-2">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-[var(--muted)]">Progress</span>
          <span className="text-[10px] font-medium text-[var(--text)]">
            {task.progress}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[var(--surface-soft)] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${task.progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full rounded-full bg-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px]">
        <span className={`font-medium ${isOverdue ? "text-[var(--danger)]" : "text-[var(--muted)]"}`}>
          {task.dueDate}
        </span>
        <span className="text-[var(--muted)]">{memberName}</span>
      </div>

      {task.riskLevel !== "Normal" && (
        <div className="mt-2 flex items-center gap-1">
          <span
            className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
              task.riskLevel === "Blocked"
                ? "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30"
                : "text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30"
            }`}
          >
            {task.riskLevel}
          </span>
        </div>
      )}
    </motion.div>
  );
}
