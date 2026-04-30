import { motion } from "framer-motion";
import { AlertTriangle, BarChart3, CheckCircle2, Clock3, Flame, Gauge, ListTodo, Timer } from "lucide-react";
import type { DashboardStats } from "../types";

interface StatGridProps {
  stats: DashboardStats;
}

export function StatGrid({ stats }: StatGridProps) {
  const cards = [
    { title: "Total tasks", value: stats.totalTasks, note: "Current filtered scope", icon: ListTodo, tone: "cyan" },
    { title: "Done", value: stats.doneTasks, note: "Completed work", icon: CheckCircle2, tone: "green" },
    { title: "In progress", value: stats.inProgressTasks, note: "Active execution", icon: Timer, tone: "violet" },
    { title: "High priority", value: stats.highPriorityTasks, note: "High or urgent", icon: Flame, tone: "orange" },
    { title: "Avg progress", value: `${stats.averageProgress}%`, note: "Mean task progress", icon: BarChart3, tone: "blue" },
    { title: "Due soon", value: stats.dueSoonTasks, note: "Next seven days", icon: Clock3, tone: "amber" },
    { title: "Risk tasks", value: stats.riskTasks, note: "At risk or blocked", icon: AlertTriangle, tone: "rose" },
    { title: "Health score", value: stats.healthScore, note: "Progress, risk, time", icon: Gauge, tone: "green" }
  ];

  return (
    <section className="stats-grid" aria-label="Dashboard statistics">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.article
            className={`stat-card tone-${card.tone}`}
            key={card.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.035, duration: 0.22 }}
          >
            <div className="stat-card-icon" aria-hidden="true">
              <Icon size={17} />
            </div>
            <div>
              <span>{card.title}</span>
              <motion.strong
                key={String(card.value)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
              >
                {card.value}
              </motion.strong>
              <small>{card.note}</small>
            </div>
          </motion.article>
        );
      })}
    </section>
  );
}
