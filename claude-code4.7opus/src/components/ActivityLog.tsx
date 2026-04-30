import { motion } from "framer-motion";
import { t } from "../i18n";
import type { ActivityLog as Log } from "../types";
import { EmptyState } from "./EmptyState";

type Props = {
  logs: Log[];
};

const TYPE_COLOR: Record<Log["type"], string> = {
  create: "var(--accent)",
  update: "var(--accent)",
  status: "var(--success)",
  delete: "var(--danger)",
  save: "var(--success)",
  import: "var(--accent)",
  reset: "var(--warn)",
  error: "var(--danger)"
};

function formatRelative(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return timestamp;
    return date.toLocaleString();
  } catch {
    return timestamp;
  }
}

export function ActivityLog({ logs }: Props) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--text)]">Activity Log</h2>
        <span className="text-xs text-[var(--muted)]">{logs.length} entries</span>
      </div>
      {logs.length === 0 ? (
        <EmptyState title={t.empty.noLogs} />
      ) : (
        <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {logs.slice(0, 40).map((log) => (
            <motion.li
              key={log.id}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-start gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] p-2 text-xs"
            >
              <span
                aria-hidden="true"
                className="mt-1 inline-block h-2 w-2 flex-shrink-0 rounded-full"
                style={{ background: TYPE_COLOR[log.type] }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[var(--text)]">{log.message}</div>
                {log.taskTitle && (
                  <div className="text-[var(--muted)]">↳ {log.taskTitle}</div>
                )}
              </div>
              <div className="flex-shrink-0 text-[10px] text-[var(--muted)]">
                {formatRelative(log.timestamp)}
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}
