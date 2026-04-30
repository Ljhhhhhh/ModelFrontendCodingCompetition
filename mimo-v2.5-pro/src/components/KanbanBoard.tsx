import React from "react";
import type { Task, TaskStatus, Member } from "../types";
import { statuses } from "../data";
import { t } from "../i18n";
import TaskCard from "./TaskCard";
import EmptyState from "./EmptyState";

type Props = {
  tasks: Task[];
  members: Member[];
  selectedTaskId: string | null;
  onSelect: (id: string) => void;
};

const statusColors: Record<TaskStatus, string> = {
  Backlog: "border-[var(--status-backlog)]",
  Todo: "border-[var(--status-todo)]",
  "In Progress": "border-[var(--status-inprogress)]",
  Review: "border-[var(--status-review)]",
  Done: "border-[var(--status-done)]",
};

const statusDots: Record<TaskStatus, string> = {
  Backlog: "bg-[var(--status-backlog)]",
  Todo: "bg-[var(--status-todo)]",
  "In Progress": "bg-[var(--status-inprogress)]",
  Review: "bg-[var(--status-review)]",
  Done: "bg-[var(--status-done)]",
};

export default function KanbanBoard({ tasks, members, selectedTaskId, onSelect }: Props) {
  const grouped = statuses.reduce(
    (acc, status) => {
      acc[status] = tasks.filter((tk) => tk.status === status);
      return acc;
    },
    {} as Record<TaskStatus, Task[]>
  );

  if (tasks.length === 0) {
    return <EmptyState variant="noResults" />;
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {statuses.map((status) => (
        <div
          key={status}
          className={`flex-1 min-w-[220px] rounded-xl border-t-2 ${statusColors[status]} bg-[var(--surface-soft)] p-2`}
          aria-label={`${t.accessibility.kanbanColumn}: ${status}`}
        >
          <div className="flex items-center gap-2 px-2 py-1.5 mb-2">
            <span className={`w-2 h-2 rounded-full ${statusDots[status]}`} />
            <span className="text-xs font-semibold text-[var(--text)]">{status}</span>
            <span className="text-[10px] text-[var(--muted)] ml-auto">
              {grouped[status].length}
            </span>
          </div>
          <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto">
            {grouped[status].map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                member={members.find((m) => m.id === task.assigneeId)}
                isSelected={task.id === selectedTaskId}
                onClick={() => onSelect(task.id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
