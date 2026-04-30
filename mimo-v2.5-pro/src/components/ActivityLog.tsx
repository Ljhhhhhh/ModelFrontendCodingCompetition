import React from "react";
import type { ActivityLog as ActivityLogType } from "../types";
import { t } from "../i18n";

type Props = {
  logs: ActivityLogType[];
};

const typeIcons: Record<string, { icon: string; color: string }> = {
  create: { icon: "+", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  update: { icon: "✎", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  status: { icon: "↗", color: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400" },
  delete: { icon: "✕", color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
  save: { icon: "✓", color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400" },
  import: { icon: "↓", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  reset: { icon: "↺", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  error: { icon: "!", color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
};

export default function ActivityLog({ logs }: Props) {
  if (logs.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="text-sm font-semibold text-[var(--text)] mb-3">{t.accessibility.activityLog}</h3>
        <p className="text-xs text-[var(--muted)]">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-[var(--text)] mb-3">{t.accessibility.activityLog}</h3>
      <div className="space-y-2 max-h-[240px] overflow-y-auto">
        {logs.slice(0, 20).map((log) => {
          const style = typeIcons[log.type] || typeIcons.update;
          return (
            <div key={log.id} className="flex items-start gap-2.5 py-1.5">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${style.color}`}
              >
                {style.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[var(--text)] leading-relaxed">{log.message}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {log.taskTitle && (
                    <span className="text-[10px] text-[var(--muted)] truncate">{log.taskTitle}</span>
                  )}
                  <span className="text-[10px] text-[var(--muted)] shrink-0">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
