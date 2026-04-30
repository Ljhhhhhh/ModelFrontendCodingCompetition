import React from 'react';
import type { Task, Action, Member } from '../types';
import { motion } from 'framer-motion';

type TaskCardProps = {
  task: Task;
  isSelected: boolean;
  members: Member[];
  dispatch: React.Dispatch<Action>;
};

const PRIORITY_BADGE: Record<string, { bg: string; text: string }> = {
  Low: { bg: 'rgba(148,163,184,0.15)', text: '#94a3b8' },
  Medium: { bg: 'rgba(2,132,199,0.15)', text: '#0284c7' },
  High: { bg: 'rgba(217,119,6,0.15)', text: '#d97706' },
  Urgent: { bg: 'rgba(225,29,72,0.15)', text: '#e11d48' },
};

const RISK_BADGE: Record<string, { bg: string; text: string }> = {
  Normal: { bg: 'rgba(5,150,105,0.15)', text: '#059669' },
  'At Risk': { bg: 'rgba(217,119,6,0.15)', text: '#d97706' },
  Blocked: { bg: 'rgba(225,29,72,0.15)', text: '#e11d48' },
};

export default function TaskCard({ task, isSelected, members, dispatch }: TaskCardProps) {
  const priorityStyle = PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium;
  const riskStyle = RISK_BADGE[task.riskLevel] || RISK_BADGE.Normal;
  const memberName = members.find(m => m.id === task.assigneeId)?.name || task.assigneeId;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => dispatch({ type: 'selectTask', payload: { id: task.id } })}
      className={`cursor-pointer rounded-xl border p-3 transition-shadow ${
        isSelected
          ? 'border-[var(--accent)] shadow-[0_0_0_2px_var(--accent)]'
          : 'border-[var(--border)] hover:shadow-[var(--shadow)]'
      } bg-[var(--surface)]`}
    >
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-[var(--text)] leading-tight line-clamp-2">
          {task.title}
        </h4>
      </div>

      <div className="mb-2 flex flex-wrap gap-1">
        <span
          className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{ backgroundColor: priorityStyle.bg, color: priorityStyle.text }}
        >
          {task.priority}
        </span>
        <span
          className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{ backgroundColor: riskStyle.bg, color: riskStyle.text }}
        >
          {task.riskLevel}
        </span>
      </div>

      <div className="mb-2">
        <div className="flex items-center justify-between text-[10px] text-[var(--muted)] mb-0.5">
          <span>Progress</span>
          <span>{task.progress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--surface-soft)]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${task.progress}%`,
              backgroundColor: task.progress >= 100 ? 'var(--success)' : 'var(--accent)',
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
        <span>{memberName}</span>
        <span>{task.dueDate}</span>
      </div>

      {task.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded bg-[var(--surface-soft)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]"
            >
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="text-[10px] text-[var(--muted)]">+{task.tags.length - 3}</span>
          )}
        </div>
      )}
    </motion.div>
  );
}