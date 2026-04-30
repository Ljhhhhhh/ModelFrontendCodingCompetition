import React, { useContext, useMemo } from "react";
import { Task, TaskStatus } from "../types";
import { i18n } from "../i18n";
import { AppContext } from "../App";
import { TaskCard } from "./TaskCard";
import { EmptyState } from "./EmptyState";
import { motion } from "framer-motion";

const columns: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Review", "Done"];

interface KanbanBoardProps {
  tasks: Task[];
}

export function KanbanBoard({ tasks }: KanbanBoardProps) {
  const { state, dispatch } = useContext(AppContext);

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      "Backlog": [],
      "Todo": [],
      "In Progress": [],
      "Review": [],
      "Done": [],
    };
    for (const task of tasks) {
      map[task.status].push(task);
    }
    return map;
  }, [tasks]);

  return (
    <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold" style={{ color: "var(--text)" }}>
          Kanban Board
        </h2>
        <button
          onClick={() => dispatch({ type: "createTask" })}
          className="px-3 py-1.5 rounded-lg text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "var(--accent)" }}
        >
          + {i18n.taskDetails.newTask}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {columns.map((col) => (
          <div key={col} className="rounded-xl p-3" style={{ backgroundColor: "var(--surface-soft)" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>
                {i18n.kanban.columns[col]}
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--border)", color: "var(--muted)" }}>
                {tasksByStatus[col].length}
              </span>
            </div>

            <div className="space-y-2 min-h-[60px]">
              {tasksByStatus[col].length === 0 ? (
                <div className="text-center py-4 text-xs" style={{ color: "var(--muted)" }}>
                  {i18n.emptyState.noTasks}
                </div>
              ) : (
                tasksByStatus[col].map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                  >
                    <TaskCard task={task} />
                  </motion.div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="mt-4">
          <EmptyState message={i18n.emptyState.noTasks} hint={i18n.emptyState.noTasksHint} />
        </div>
      )}
    </div>
  );
}
