type EmptyStateProps = {
  title: string;
  body: string;
  compact?: boolean;
};

export function EmptyState({ title, body, compact = false }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-soft)] text-center ${
        compact ? "min-h-24 p-4" : "min-h-44 p-8"
      }`}
    >
      <div className="mb-2 h-2 w-12 rounded-full bg-[var(--accent)]" />
      <h3 className="text-sm font-semibold text-[var(--text)]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[var(--muted)]">{body}</p>
    </div>
  );
}
