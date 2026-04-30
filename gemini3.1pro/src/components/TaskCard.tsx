import React, { useContext } from 'react';
import { AppContext } from '../App';
import { Task } from '../types';
import { i18n } from '../i18n';
import { motion } from 'framer-motion';
import { Clock, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export default function TaskCard({ task }: { task: Task }) {
  const { state, dispatch } = useContext(AppContext);
  const isSelected = state.selectedTaskId === task.id;

  const handleClick = () => {
    if (state.selectedTaskId !== task.id) {
      if (state.form.isDirty) {
        dispatch({ type: 'showConfirmDialog', payload: {
          type: 'discardChanges',
          title: i18n.confirmDialog.discardTitle,
          message: i18n.confirmDialog.discardMessage,
          targetId: task.id
        }});
      } else {
        dispatch({ type: 'selectTask', payload: { id: task.id } });
      }
    }
  };

  const priorityColors = {
    Urgent: 'bg-red-500/10 text-red-500 border-red-500/20',
    High: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    Medium: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    Low: 'bg-slate-500/10 text-slate-500 border-slate-500/20'
  };

  const riskColors = {
    Blocked: 'text-red-500',
    'At Risk': 'text-orange-500',
    Normal: 'text-[var(--muted)]'
  };

  return (
    <motion.div
      layoutId={`task-${task.id}`}
      whileHover={{ y: -2, scale: 1.01 }}
      onClick={handleClick}
      className={twMerge(clsx(
        "cursor-pointer rounded-lg border bg-[var(--surface)] p-3 shadow-sm transition-all",
        isSelected ? "border-[var(--accent)] ring-1 ring-[var(--accent)]" : "border-[var(--border)] hover:border-[var(--muted)]"
      ))}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') handleClick(); }}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="line-clamp-2 text-sm font-medium text-[var(--text)]">{task.title}</h4>
      </div>

      <div className="mb-3 flex flex-wrap gap-1">
        <span className={clsx("rounded border px-1.5 py-0.5 text-[10px] font-semibold", priorityColors[task.priority])}>
          {task.priority}
        </span>
        {task.tags.slice(0, 2).map(tag => (
          <span key={tag} className="rounded bg-[var(--surface-soft)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
            {tag}
          </span>
        ))}
        {task.tags.length > 2 && (
          <span className="rounded bg-[var(--surface-soft)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
            +{task.tags.length - 2}
          </span>
        )}
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-[var(--muted)] mb-1">
          <span>Progress</span>
          <span>{task.progress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-soft)]">
          <div 
            className="h-full bg-[var(--accent)] transition-all duration-500" 
            style={{ width: `${task.progress}%` }} 
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[var(--muted)] mt-auto pt-2 border-t border-[var(--border)]">
        <div className="flex items-center gap-1">
          <Clock size={12} />
          {task.dueDate.substring(5)}
        </div>
        
        {task.riskLevel !== 'Normal' ? (
          <div className={clsx("flex items-center gap-1 font-medium", riskColors[task.riskLevel])}>
            <AlertCircle size={12} />
            {task.riskLevel}
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 rounded-full bg-[var(--accent)] text-white flex items-center justify-center text-[8px] font-bold">
              {state.members.find(m => m.id === task.assigneeId)?.name.charAt(0) || '?'}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
