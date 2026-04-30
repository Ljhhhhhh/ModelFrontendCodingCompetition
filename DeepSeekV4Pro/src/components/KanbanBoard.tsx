import { useAppState } from "../appContext";
import type { Task, TaskStatus } from "../types";
import { statuses } from "../data";
import TaskCard from "./TaskCard";
import { DICT } from "../i18n";

type KanbanBoardProps = {
  tasks: Task[];
  memberMap: Record<string, string>;
};

export default function KanbanBoard({ tasks, memberMap }: KanbanBoardProps) {
  const { state, dispatch } = useAppState();

  const columns = statuses.map((status) => ({
    status,
    tasks: tasks.filter((t) => t.status === status),
  }));

  const handleTaskClick = (task: Task) => {
    if (state.form.isDirty && state.form.originalTaskId !== task.id) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: DICT.confirm.discardTitle,
          message: DICT.confirm.discardMessage,
        },
      });
      return;
    }
    dispatch({ type: "selectTask", payload: { id: task.id } });
  };

  const handleNewTask = () => {
    if (state.form.isDirty) {
      dispatch({
        type: "showConfirmDialog",
        payload: {
          type: "discardChanges",
          title: DICT.confirm.discardTitle,
          message: DICT.confirm.discardMessage,
        },
      });
      return;
    }
    dispatch({ type: "createTask" });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[var(--text)] uppercase tracking-wide">
          Board
        </h2>
        <button
          onClick={handleNewTask}
          className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity"
        >
          {DICT.taskDetails.newTask}
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {columns.map((col) => (
          <div
            key={col.status}
            className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] p-3 min-h-[200px]"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[var(--text)] uppercase tracking-wider">
                {col.status}
              </h3>
              <span className="text-[10px] font-medium text-[var(--muted)] bg-[var(--surface)] px-2 py-0.5 rounded-full">
                {col.tasks.length}
              </span>
            </div>
            <div className="space-y-2">
              {col.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  memberName={memberMap[task.assigneeId] || task.assigneeId}
                  isSelected={state.selectedTaskId === task.id}
                  onClick={() => handleTaskClick(task)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
