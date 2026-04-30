import React, { useContext } from "react";
import { Task, Priority, RiskLevel, TaskStatus } from "../types";
import { AppContext } from "../App";
import { members } from "../data";
import { motion } from "framer-motion";

interface TaskCardProps {
  task: Task;
}

const priorityColors: Record<Priority, string> = {
  Low: "var(--muted)",
  Medium: "#60a5fa",
  High: "#f59e0b",
  Urgent: "#e11d48",
};

const riskColors: Record<RiskLevel, string> = {
  Normal: "var(--success)",
  "At Risk": "#f59e0b",
  Blocked: "var(--danger)",
};

export function TaskCard({ task }: TaskCardProps) {
  const { state, dispatch } = useContext(AppContext);
  const isSelected = state.selectedTaskId === task.id;
  const assignee = members.find((m) => m.id === task.assigneeId);

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
      onClick={() => dispatch({ type: "selectTask", payload: { id: task.id } })}
      className={`rounded-xl border p-3 cursor-pointer transition-all ${isSelected ? "ring-2 ring-[var(--accent)]" : ""}`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: isSelected ? "var(--accent)" : "var(--border)",
      }}
      role="button"
      tabIndex={0}
      aria-label={`Task: ${task.title}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          dispatch({ type: "selectTask", payload: { id: task.id } });
        }
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-sm font-medium line-clamp-2" style={{ color: "var(--text)" }}>
          {task.title}
        </h4>
        <span
          className="text-[10px] px-1.5 py-0.5 rounded-full font-medium whitespace-nowrap"
          style={{ backgroundColor: priorityColors[task.priority] + "20", color: priorityColors[task.priority] }}
        >
          {task.priority}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-2">
        {task.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-[10px] px-1.5 py-0.5 rounded"
            style={{ backgroundColor: "var(--surface-soft)", color: "var(--muted)" }}
          >
            {tag}
          </span>
        ))}
        {task.tags.length > 3 && (
          <span className="text-[10px]" style={{ color: "var(--muted)" }}>
            +{task.tags.length - 3}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-xs mb-2" style={{ color: "var(--muted)" }}>
        <span>{assignee?.name || "Unassigned"}</span>
        <span
          className="text-[10px] px-1.5 py-0.5 rounded-full"
          style={{ backgroundColor: riskColors[task.riskLevel] + "20", color: riskColors[task.riskLevel] }}
        >
          {task.riskLevel}
        </span>
      </div>

      <div className="mb-1">
        <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--border)" }}>
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${task.progress}%`,
              backgroundColor: task.progress === 100 ? "var(--success)" : "var(--accent)",
            }}
          />
        </div>
        <div className="flex justify-between text-[10px] mt-1" style={{ color: "var(--muted)" }}>
          <span>{task.progress}%</span>
          <span>{task.dueDate}</span>
        </div>
      </div>
    </motion.div>
  );
}
