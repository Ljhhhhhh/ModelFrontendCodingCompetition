import React from "react";
import { ActivityLog as ActivityLogType } from "../types";
import { i18n } from "../i18n";
import { EmptyState } from "./EmptyState";
import { motion } from "framer-motion";

interface ActivityLogProps {
  logs: ActivityLogType[];
}

const typeColors: Record<ActivityLogType["type"], string> = {
  create: "var(--success)",
  update: "var(--accent)",
  status: "#8b5cf6",
  delete: "var(--danger)",
  save: "var(--accent)",
  import: "#8b5cf6",
  reset: "#f59e0b",
  error: "var(--danger)",
};

export function ActivityLog({ logs }: ActivityLogProps) {
  const sortedLogs = [...logs].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  if (sortedLogs.length === 0) {
    return (
      <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <h3 className="font-semibold mb-3" style={{ color: "var(--text)" }}>
          Activity Log
        </h3>
        <EmptyState message={i18n.emptyState.logsEmpty} />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
      <h3 className="font-semibold mb-3" style={{ color: "var(--text)" }}>
        Activity Log
      </h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {sortedLogs.map((log) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.15 }}
            className="flex items-start gap-3 p-2 rounded-lg"
            style={{ backgroundColor: "var(--surface-soft)" }}
          >
            <div
              className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
              style={{ backgroundColor: typeColors[log.type] }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm" style={{ color: "var(--text)" }}>{log.message}</p>
              {log.taskTitle && (
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{log.taskTitle}</p>
              )}
            </div>
            <span className="text-[10px] flex-shrink-0" style={{ color: "var(--muted)" }}>
              {new Date(log.timestamp).toLocaleDateString()}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
