import React from 'react';
import type { Task, Action, Member } from '../types';
import { motion } from 'framer-motion';
import TaskCard from './TaskCard';

type KanbanBoardProps = {
  tasks: Task[];
  selectedTaskId: string | null;
  members: Member[];
  dispatch: React.Dispatch<Action>;
};

const columns: { status: Task['status']; label: string; color: string }[] = [
  { status: 'Backlog', label: 'Backlog', color: '#94a3b8' },
  { status: 'Todo', label: 'Todo', color: '#64748b' },
  { status: 'In Progress', label: 'In Progress', color: '#d97706' },
  { status: 'Review', label: 'Review', color: '#7c3aed' },
  { status: 'Done', label: 'Done', color: '#059669' },
];

export default function KanbanBoard({ tasks, selectedTaskId, members, dispatch }: KanbanBoardProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 overflow-x-auto">
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        return (
          <div key={col.status} className="min-w-[200px]">
            <div className="mb-2 flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: col.color }}
              />
              <span className="text-sm font-semibold text-[var(--text)]">{col.label}</span>
              <span className="text-xs text-[var(--muted)]">({colTasks.length})</span>
            </div>
            <div className="flex flex-col gap-2">
              {colTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--muted)]">
                  No tasks
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isSelected={task.id === selectedTaskId}
                    members={members}
                    dispatch={dispatch}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}