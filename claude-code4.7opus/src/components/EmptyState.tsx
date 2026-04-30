type Props = {
  title: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
};

export function EmptyState({ title, message, icon, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-soft)] p-8 text-center">
      <div
        aria-hidden="true"
        className="text-3xl"
        style={{ color: "var(--muted)" }}
      >
        {icon ?? "✨"}
      </div>
      <div className="text-sm font-semibold text-[var(--text)]">{title}</div>
      {message && (
        <div className="max-w-sm text-xs text-[var(--muted)]">{message}</div>
      )}
      {action}
    </div>
  );
}
