import React, { useContext } from 'react';
import { AppContext } from '../App';
import { ActivityLogType } from '../types';
import { PlusCircle, Edit, CheckCircle, Trash, Save, Download, RotateCcw, AlertTriangle, FileJson } from 'lucide-react';

const icons: Record<ActivityLogType, React.ReactNode> = {
  create: <PlusCircle size={14} className="text-green-500" />,
  update: <Edit size={14} className="text-blue-500" />,
  status: <CheckCircle size={14} className="text-purple-500" />,
  delete: <Trash size={14} className="text-red-500" />,
  save: <Save size={14} className="text-[var(--text)]" />,
  import: <FileJson size={14} className="text-orange-500" />,
  reset: <RotateCcw size={14} className="text-[var(--danger)]" />,
  error: <AlertTriangle size={14} className="text-[var(--danger)]" />,
};

export default function ActivityLogPanel() {
  const { state } = useContext(AppContext);
  const logs = [...state.logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 50);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-[var(--text)]">Activity Log</h3>
      <div className="flex max-h-60 flex-col gap-3 overflow-y-auto pr-2">
        {logs.map(log => (
          <div key={log.id} className="flex items-start gap-3 text-sm">
            <div className="mt-0.5 flex-shrink-0">{icons[log.type]}</div>
            <div className="flex-1">
              <p className="text-[var(--text)]">
                {log.message}
                {log.taskTitle && <span className="font-medium"> - {log.taskTitle}</span>}
              </p>
              <span className="text-xs text-[var(--muted)]">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <p className="text-sm text-[var(--muted)]">No recent activity.</p>
        )}
      </div>
    </div>
  );
}
