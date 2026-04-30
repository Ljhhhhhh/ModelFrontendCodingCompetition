import { useCommandCenter } from "../appContext";

export function ActivityLog() {
  const { state } = useCommandCenter();
  const logs = [...state.logs].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)).slice(0, 12);

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label="Activity log">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[var(--text)]">Activity log</h2>
        <span className="text-sm text-[var(--muted)]">{state.logs.length} events</span>
      </div>
      <ol className="space-y-3">
        {logs.map((log) => (
          <li key={log.id} className="grid gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] p-3 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">{log.type}</span>
            <div>
              <p className="text-sm font-medium text-[var(--text)]">{log.message}</p>
              {log.taskTitle ? <p className="text-xs text-[var(--muted)]">{log.taskTitle}</p> : null}
            </div>
            <time className="text-xs text-[var(--muted)]" dateTime={log.timestamp}>
              {new Date(log.timestamp).toLocaleString()}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
