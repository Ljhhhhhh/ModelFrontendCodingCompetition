import { useAppContext } from "../App";
import { i18n } from "../i18n";
import { motion, AnimatePresence } from "framer-motion";

const LOG_TYPE_ICONS: Record<string, string> = {
  create: "➕",
  update: "✏️",
  status: "🔄",
  delete: "🗑️",
  save: "💾",
  import: "📥",
  reset: "🔄",
  error: "⚠️"
};

export default function ActivityLog() {
  const { state } = useAppContext();
  const { logs } = state;

  return (
    <div className="card p-4">
      <h2 className="text-lg font-semibold text-[var(--text)] mb-4">{i18n.activity.title}</h2>

      {logs.length === 0 ? (
        <p className="text-[var(--muted)] text-center py-8">{i18n.activity.empty}</p>
      ) : (
        <div className="space-y-3 max-h-[300px] overflow-y-auto">
          <AnimatePresence>
            {logs.slice(0, 50).map((log, index) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-[var(--surface-soft)]"
              >
                <span className="text-lg">{LOG_TYPE_ICONS[log.type] || "📌"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[var(--text)]">{log.message}</p>
                  {log.taskTitle && (
                    <p className="text-xs text-[var(--muted)] mt-1 truncate">
                      Task: {log.taskTitle}
                    </p>
                  )}
                  <p className="text-xs text-[var(--muted)] mt-1">
                    {new Date(log.timestamp).toLocaleString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}