import { motion } from "framer-motion";
import type { DashboardStats } from "../selectors";
import { DICT } from "../i18n";

const cardDefs = [
  { key: "totalTasks", label: DICT.stats.totalTasks, color: "var(--accent)" },
  { key: "doneTasks", label: DICT.stats.doneTasks, color: "var(--success)" },
  { key: "inProgressTasks", label: DICT.stats.inProgress, color: "#f59e0b" },
  { key: "urgentTasks", label: DICT.stats.urgent, color: "#ef4444" },
  { key: "riskTasks", label: DICT.stats.atRisk, color: "var(--danger)" },
  { key: "dueSoonTasks", label: DICT.stats.dueSoon, color: "#8b5cf6" },
] as const;

type StatCardsProps = {
  stats: DashboardStats;
};

export default function StatCards({ stats }: StatCardsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {cardDefs.map((def, i) => (
        <motion.div
          key={def.key}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3 }}
          className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm"
        >
          <p className="text-xs text-[var(--muted)] mb-2 font-medium">
            {def.label}
          </p>
          <p
            className="text-2xl font-bold"
            style={{ color: def.color }}
          >
            {stats[def.key as keyof DashboardStats]}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
