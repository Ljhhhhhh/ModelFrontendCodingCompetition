import React from 'react';

type EmptyStateProps = {
  title?: string;
  description?: string;
};

export default function EmptyState({ title = 'No results', description = 'No tasks match the current filter criteria.' }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-5xl mb-4 opacity-30">🔍</div>
      <h3 className="text-base font-semibold text-[var(--text)] mb-1">{title}</h3>
      <p className="text-sm text-[var(--muted)] max-w-sm">{description}</p>
    </div>
  );
}