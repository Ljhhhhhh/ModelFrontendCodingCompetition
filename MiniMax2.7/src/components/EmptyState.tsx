import { i18n } from "../i18n";

export default function EmptyState() {
  return (
    <div className="card p-12 text-center">
      <div className="text-4xl mb-4">📋</div>
      <h3 className="text-lg font-semibold text-[var(--text)] mb-2">{i18n.empty.noTasks}</h3>
      <p className="text-[var(--muted)]">{i18n.empty.tryAdjusting}</p>
    </div>
  );
}