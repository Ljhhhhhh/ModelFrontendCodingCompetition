import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title, description }: { title: string, description: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-soft)] p-12 text-center opacity-80">
      <Inbox size={48} className="mb-4 text-[var(--muted)] opacity-50" />
      <h3 className="mb-2 text-lg font-semibold text-[var(--text)]">{title}</h3>
      <p className="max-w-sm text-sm text-[var(--muted)]">{description}</p>
    </div>
  );
}
