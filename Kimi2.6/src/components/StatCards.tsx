import { motion } from "framer-motion";
import { i18n } from "../i18n";

export default function StatCards({ stats }: { stats: ReturnType<typeof import("../selectors").getDashboardStats> }) {
  const cards = [
    { label: i18n.stats.totalTasks, value: stats.totalTasks, color: "var(--text)" },
    { label: i18n.stats.doneTasks, value: stats.doneTasks, color: "var(--success)" },
    { label: i18n.stats.inProgressTasks, value: stats.inProgressTasks, color: "var(--accent)" },
    { label: i18n.stats.urgentTasks, value: stats.urgentTasks, color: "var(--danger)" },
    { label: i18n.stats.riskTasks, value: stats.riskTasks, color: "var(--warning)" },
    { label: i18n.stats.averageProgress, value: `${stats.averageProgress}%`, color: "var(--text)" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <p className="text-xs text-[var(--muted)] font-medium">{card.label}</p>
          <p className="text-2xl font-bold mt-1" style={{ color: card.color }}>
            {card.value}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
