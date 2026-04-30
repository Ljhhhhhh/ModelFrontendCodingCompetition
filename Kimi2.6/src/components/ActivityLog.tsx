import { motion } from "framer-motion";
import { ActivityLog as ActivityLogType } from "../types";
import { i18n } from "../i18n";

const typeIcon: Record<ActivityLogType["type"], string> = {
  create: "+",
  update: "✎",
  status: "⇄",
  delete: "−",
  save: "💾",
  import: "↓",
  reset: "↺",
  error: "!",
};

const typeColor: Record<ActivityLogType["type"], string> = {
  create: "var(--success)",
  update: "var(--accent)",
  status: "var(--accent)",
  delete: "var(--danger)",
  save: "var(--success)",
  import: "var(--accent)",
  reset: "var(--warning)",
  error: "var(--danger)",
};

export default function ActivityLog({ logs }: { logs: ActivityLogType[] }) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h2 className="text-sm font-semibold mb-3">{i18n.activityLog.title}</h2>
      {logs.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">{i18n.activityLog.empty}</p>
      ) : (
        <ul className="space-y-2 max-h-64 overflow-auto pr-1">
          {logs.map((log, i) => (
            <motion.li
              key={log.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-start gap-3 text-sm"
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5"
                style={{ backgroundColor: typeColor[log.type] }}
              >
                {typeIcon[log.type]}
              </span>
              <div className="min-w-0">
                <p className="truncate">{log.message}</p>
                {log.taskTitle && <p className="text-xs text-[var(--muted)] truncate">{log.taskTitle}</p>}
                <p className="text-xs text-[var(--muted)]">{new Date(log.timestamp).toLocaleString()}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}
