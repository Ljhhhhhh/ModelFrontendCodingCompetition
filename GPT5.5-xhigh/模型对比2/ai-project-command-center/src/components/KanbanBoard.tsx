import { statuses } from "../data";
import { copy } from "../i18n";
import { useCommandCenter } from "../appContext";
import { EmptyState } from "./EmptyState";
import { TaskCard } from "./TaskCard";

export function KanbanBoard() {
  const { sortedTasks } = useCommandCenter();

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label="Kanban board">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-[var(--text)]">Kanban</h2>
        <p className="text-sm text-[var(--muted)]">{sortedTasks.length} visible tasks</p>
      </div>
      {sortedTasks.length === 0 ? <EmptyState title={copy.empty.title} body={copy.empty.body} /> : null}
      <div className="mt-4 grid gap-3 overflow-x-auto pb-1 lg:grid-cols-5">
        {statuses.map((status) => {
          const tasks = sortedTasks.filter((task) => task.status === status);
          return (
            <div key={status} className="min-h-80 min-w-[16rem] rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] p-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--text)]">{status}</h3>
                <span className="rounded-full bg-[var(--surface-strong)] px-2 py-0.5 text-xs text-[var(--muted)]">{tasks.length}</span>
              </div>
              <div className="space-y-3">
                {tasks.length ? (
                  tasks.map((task) => <TaskCard key={task.id} task={task} />)
                ) : (
                  <EmptyState title={copy.empty.board} body={status} compact />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
