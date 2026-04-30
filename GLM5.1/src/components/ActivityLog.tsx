import React from 'react';
import type { ActivityLog } from '../types';
import t from '../i18n';

type ActivityLogProps = {
  logs: ActivityLog[];
};

const TYPE_STYLES: Record<string, { bg: string; color: string }> = {
  create: { bg: 'rgba(5,150,105,0.15)', color: 'var(--success)' },
  update: { bg: 'rgba(2,132,199,0.15)', color: 'var(--accent)' },
  status: { bg: 'rgba(124,58,237,0.15)', color: '#7c3aed' },
  delete: { bg: 'rgba(225,29,72,0.15)', color: 'var(--danger)' },
  save: { bg: 'rgba(5,150,105,0.15)', color: 'var(--success)' },
  import: { bg: 'rgba(2,132,199,0.15)', color: 'var(--accent)' },
  reset: { bg: 'rgba(217,119,6,0.15)', color: 'var(--warning)' },
  error: { bg: 'rgba(225,29,72,0.15)', color: 'var(--danger)' },
};

export default function ActivityLog({ logs }: ActivityLogProps) {
  const recentLogs = [...logs].reverse().slice(0, 20);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <h3 className="mb-3 text-sm font-semibold text-[var(--text)]">{t.activityLog.title}</h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {recentLogs.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">No activity yet</p>
        ) : (
          recentLogs.map((log) => {
            const style = TYPE_STYLES[log.type] || TYPE_STYLES.update;
            const typeLabel = t.activityLog.types[log.type as keyof typeof t.activityLog.types] || log.type;
            return (
              <div key={log.id} className="flex items-start gap-2 text-xs">
                <span
                  className="mt-0.5 inline-flex shrink-0 rounded-full px-1.5 py-0.5 font-medium"
                  style={{ backgroundColor: style.bg, color: style.color }}
                >
                  {typeLabel}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[var(--text)] truncate">{log.message}</p>
                  <p className="text-[var(--muted)]">
                    {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}