import { useMemo } from "react";
import { statuses } from "../data";
import { t } from "../i18n";
import type { Member, Task, TaskStatus } from "../types";
import { EmptyState } from "./EmptyState";
import { TaskCard } from "./TaskCard";

type Props = {
  tasks: Task[];
  members: Member[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
};

const COLUMN_TINT: Record<TaskStatus, string> = {
  Backlog: "border-slate-400/30",
  Todo: "border-sky-400/30",
  "In Progress": "border-amber-400/40",
  Review: "border-violet-400/40",
  Done: "border-emerald-400/40"
};

export function KanbanBoard({
  tasks,
  members,
  selectedTaskId,
  onSelectTask
}: Props) {
  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );
  const grouped = useMemo(() => {
    const m: Record<TaskStatus, Task[]> = {
      Backlog: [],
      Todo: [],
      "In Progress": [],
      Review: [],
      Done: []
    };
    for (const task of tasks) m[task.status].push(task);
    return m;
  }, [tasks]);

  const totalTasks = tasks.length;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow)]">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-semibold text-[var(--text)]">
          {t.kanban.title}
        </div>
        <div className="text-xs text-[var(--muted)]">
          {totalTasks} {totalTasks === 1 ? "task" : "tasks"}
        </div>
      </div>

      {totalTasks === 0 ? (
        <EmptyState
          title={t.empty.noFilteredTasks}
          message="Try adjusting filters or creating a new task."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {statuses.map((status) => {
            const columnTasks = grouped[status];
            return (
              <section
                key={status}
                aria-label={status}
                className={`flex min-h-[160px] flex-col gap-2 rounded-xl border-t-2 bg-[var(--surface-soft)] p-2 ${COLUMN_TINT[status]}`}
              >
                <header className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    {status}
                  </span>
                  <span className="text-[10px] text-[var(--muted)]">
                    {t.kanban.columnTaskCount(columnTasks.length)}
                  </span>
                </header>
                <div className="flex flex-col gap-2">
                  {columnTasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[var(--border)] p-3 text-center text-[11px] text-[var(--muted)]">
                      {t.kanban.empty}
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        assignee={memberMap.get(task.assigneeId)}
                        isSelected={task.id === selectedTaskId}
                        onSelect={onSelectTask}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
