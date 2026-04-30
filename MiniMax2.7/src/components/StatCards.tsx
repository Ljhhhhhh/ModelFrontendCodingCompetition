import { useAppContext } from "../App";
import { getDashboardStats } from "../selectors";
import { i18n } from "../i18n";
import { motion } from "framer-motion";

export default function StatCards() {
  const { state } = useAppContext();
  const stats = getDashboardStats(state.tasks);

  const cards = [
    { label: i18n.stats.totalTasks, value: stats.totalTasks, color: "accent" },
    { label: i18n.stats.doneTasks, value: stats.doneTasks, color: "success" },
    { label: i18n.stats.inProgress, value: stats.inProgressTasks, color: "accent" },
    { label: i18n.stats.urgentTasks, value: stats.urgentTasks, color: "warning" },
    { label: i18n.stats.atRisk, value: stats.riskTasks, color: "danger" },
    { label: i18n.stats.healthScore, value: `${stats.healthScore}%`, color: stats.healthScore >= 50 ? "success" : "danger" }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="card p-4"
        >
          <p className="text-sm text-[var(--muted)] mb-1">{card.label}</p>
          <p className={`text-2xl font-bold text-[var(--${card.color})]`}>
            {card.value}
          </p>
        </motion.div>
      ))}
    </div>
  );
}