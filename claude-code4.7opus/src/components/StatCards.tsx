import { motion } from "framer-motion";
import { t } from "../i18n";
import type { DashboardStats } from "../selectors";

type Props = {
  stats: DashboardStats;
};

const cards = [
  { key: "totalTasks", label: t.stats.total, accent: "var(--accent)" },
  { key: "doneTasks", label: t.stats.done, accent: "var(--success)" },
  { key: "inProgressTasks", label: t.stats.inProgress, accent: "var(--accent)" },
  { key: "urgentTasks", label: t.stats.urgent, accent: "var(--danger)" },
  { key: "riskTasks", label: t.stats.risk, accent: "var(--warn)" },
  { key: "healthScore", label: t.stats.health, accent: "var(--success)", suffix: "" }
] as const;

export function StatCards({ stats }: Props) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      role="group"
      aria-label="Project statistics"
    >
      {cards.map((card, idx) => {
        const value = stats[card.key as keyof DashboardStats];
        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]"
          >
            <div className="text-xs uppercase tracking-wide text-[var(--muted)]">
              {card.label}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <div
                className="text-2xl font-bold leading-none"
                style={{ color: card.accent }}
              >
                {value}
              </div>
              {card.key === "healthScore" && (
                <div className="text-xs text-[var(--muted)]">/ 100</div>
              )}
            </div>
            <div className="mt-2 text-[11px] text-[var(--muted)]">
              {card.key === "healthScore"
                ? `${t.stats.averageProgress}: ${stats.averageProgress}% · ${t.stats.dueSoon}: ${stats.dueSoonTasks}`
                : null}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
