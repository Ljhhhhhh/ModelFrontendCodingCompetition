import { useAppState } from "../appContext";
import { DICT } from "../i18n";

export default function ActivityLog() {
  const { state } = useAppState();
  const recentLogs = state.logs.slice(0, 20);

  const iconMap: Record<string, string> = {
    create: "+",
    update: "~",
    status: ">",
    delete: "x",
    save: "S",
    import: "I",
    reset: "R",
    error: "!",
  };

  const colorMap: Record<string, string> = {
    create: "text-[var(--success)]",
    update: "text-[var(--accent)]",
    status: "text-[var(--accent)]",
    delete: "text-[var(--danger)]",
    save: "text-[var(--success)]",
    import: "text-[var(--accent)]",
    reset: "text-amber-500",
    error: "text-[var(--danger)]",
  };

  const bgMap: Record<string, string> = {
    create: "bg-green-100 dark:bg-green-900/20",
    update: "bg-blue-100 dark:bg-blue-900/20",
    status: "bg-blue-100 dark:bg-blue-900/20",
    delete: "bg-red-100 dark:bg-red-900/20",
    save: "bg-green-100 dark:bg-green-900/20",
    import: "bg-blue-100 dark:bg-blue-900/20",
    reset: "bg-amber-100 dark:bg-amber-900/20",
    error: "bg-red-100 dark:bg-red-900/20",
  };

  const formatTime = (ts: string) => {
    try {
      const d = new Date(ts);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return ts;
    }
  };

  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
      <h3 className="text-xs font-semibold text-[var(--text)] uppercase tracking-wide mb-3">
        {DICT.log.title}
      </h3>
      <div className="space-y-1 max-h-[200px] overflow-y-auto">
        {recentLogs.map((log) => (
          <div
            key={log.id}
            className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-[var(--surface-soft)] transition-colors text-sm"
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                bgMap[log.type] || "bg-gray-100"
              } ${colorMap[log.type] || "text-[var(--muted)]"}`}
            >
              {iconMap[log.type] || "?"}
            </span>
            <span className="text-[var(--text)] text-xs flex-1">{log.message}</span>
            <span className="text-[10px] text-[var(--muted)] shrink-0">
              {formatTime(log.timestamp)}
            </span>
          </div>
        ))}
        {recentLogs.length === 0 && (
          <p className="text-[var(--muted)] text-xs text-center py-4">
            No activity yet
          </p>
        )}
      </div>
    </div>
  );
}
