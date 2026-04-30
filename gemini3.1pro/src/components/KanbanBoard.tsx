import React, { useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { getFilteredTasks, getSortedTasks } from '../selectors';
import { statuses } from '../data';
import TaskCard from './TaskCard';

export default function KanbanBoard() {
  const { state } = useContext(AppContext);
  
  const filteredTasks = useMemo(() => getFilteredTasks(state.tasks, state.filters), [state.tasks, state.filters]);
  const sortedTasks = useMemo(() => getSortedTasks(filteredTasks, state.sortKey), [filteredTasks, state.sortKey]);

  return (
    <div className="flex h-full min-h-[600px] min-w-max gap-4 p-2">
      {statuses.map(status => {
        const columnTasks = sortedTasks.filter(t => t.status === status);
        return (
          <div key={status} className="flex w-72 flex-col rounded-xl bg-[var(--surface-soft)] p-3">
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="font-semibold text-[var(--text)]">{status}</h3>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface)] text-xs font-medium text-[var(--muted)]">
                {columnTasks.length}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {columnTasks.map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
              {columnTasks.length === 0 && (
                <div className="mt-4 text-center text-sm text-[var(--muted)] italic opacity-50">
                  Drop zone
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
