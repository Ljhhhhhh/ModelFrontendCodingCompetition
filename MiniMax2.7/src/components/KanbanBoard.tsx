import { useAppContext } from "../App";
import { TASK_STATUSES } from "../types";
import TaskCard from "./TaskCard";
import { i18n } from "../i18n";
import { motion } from "framer-motion";

const STATUS_LABELS: Record<string, string> = {
  Backlog: i18n.kanban.backlog,
  Todo: i18n.kanban.todo,
  "In Progress": i18n.kanban.inProgress,
  Review: i18n.kanban.review,
  Done: i18n.kanban.done
};

export default function KanbanBoard() {
  const { dispatch, filteredTasks } = useAppContext();

  const tasksByStatus = TASK_STATUSES.reduce((acc, status) => {
    acc[status] = filteredTasks.filter(t => t.status === status);
    return acc;
  }, {} as Record<string, typeof filteredTasks>);

  const handleCreateTask = () => {
    dispatch({ type: "createTask" });
  };

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--text)]">Kanban Board</h2>
        <button
          onClick={handleCreateTask}
          className="btn btn-primary text-sm"
        >
          + {i18n.kanban.newTask}
        </button>
      </div>

      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max">
          {TASK_STATUSES.map((status, index) => (
            <motion.div
              key={status}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="w-72 flex-shrink-0"
            >
              <div className="bg-[var(--surface-soft)] rounded-xl p-3 min-h-[400px]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-[var(--text)]">{STATUS_LABELS[status]}</h3>
                  <span className="text-xs text-[var(--muted)] bg-[var(--surface)] px-2 py-1 rounded-full">
                    {tasksByStatus[status].length}
                  </span>
                </div>

                <div className="space-y-3">
                  {tasksByStatus[status].map(task => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                  {tasksByStatus[status].length === 0 && (
                    <p className="text-sm text-[var(--muted)] text-center py-8">
                      No tasks
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}