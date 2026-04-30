import { useMemo } from "react";
import { Task } from "../types";
import { statuses } from "../data";
import { i18n } from "../i18n";
import { useAppContext } from "../App";
import TaskCard from "./TaskCard";
import EmptyState from "./EmptyState";

const statusLabels: Record<string, string> = {
  Backlog: i18n.kanban.backlog,
  Todo: i18n.kanban.todo,
  "In Progress": i18n.kanban.inProgress,
  Review: i18n.kanban.review,
  Done: i18n.kanban.done,
};

const statusColors: Record<string, string> = {
  Backlog: "border-slate-400",
  Todo: "border-blue-400",
  "In Progress": "border-amber-400",
  Review: "border-purple-400",
  Done: "border-emerald-400",
};

export default function KanbanBoard({
  tasks,
}: {
  tasks: Task[];
}) {
  const { state, dispatch } = useAppContext();

  const columns = useMemo(() => {
    const map: Record<string, Task[]> = {};
    for (const s of statuses) map[s] = [];
    for (const t of tasks) {
      if (map[t.status]) map[t.status].push(t);
    }
    return map;
  }, [tasks]);

  const handleSelectTask = (id: string) => {
    if (state.form.isDirty && state.selectedTaskId !== id) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: i18n.confirmDialog.discardTitle,
          message: i18n.confirmDialog.discardMessage,
          targetId: id,
        },
      });
      return;
    }
    dispatch({ type: "selectTask", payload: { id } });
  };

  const handleDeleteTask = (id: string) => {
    if (state.form.isDirty && state.selectedTaskId === id) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: i18n.confirmDialog.discardTitle,
          message: i18n.confirmDialog.discardMessage,
          targetId: id,
        },
      });
      return;
    }
    dispatch({
      type: "showConfirmDialog",
      payload: {
        type: "delete",
        title: i18n.confirmDialog.deleteTitle,
        message: i18n.confirmDialog.deleteMessage,
        targetId: id,
      },
    });
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold">Tasks</h2>
        <span className="text-xs text-[var(--muted)]">{tasks.length} results</span>
      </div>

      {tasks.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {statuses.map((status) => (
            <div
              key={status}
              className={`rounded-xl border-t-4 ${statusColors[status]} bg-[var(--surface-soft)] p-3`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wide">
                  {statusLabels[status]}
                </h3>
                <span className="text-[10px] font-bold text-[var(--muted)] bg-[var(--surface)] px-1.5 py-0.5 rounded">
                  {columns[status].length}
                </span>
              </div>
              <div className="space-y-2 max-h-[32rem] overflow-auto pr-1">
                {columns[status].map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isSelected={state.selectedTaskId === task.id}
                    onClick={() => handleSelectTask(task.id)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
