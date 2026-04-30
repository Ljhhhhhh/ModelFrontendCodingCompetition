import React from "react";
import { i18n } from "../i18n";
import { motion } from "framer-motion";

interface StatCardsProps {
  stats: {
    totalTasks: number;
    doneTasks: number;
    inProgressTasks: number;
    urgentTasks: number;
    riskTasks: number;
    averageProgress: number;
    dueSoonTasks: number;
    healthScore: number;
  };
}

const statConfig = [
  { key: "totalTasks", label: i18n.statCards.totalTasks, color: "var(--accent)" },
  { key: "doneTasks", label: i18n.statCards.doneTasks, color: "var(--success)" },
  { key: "inProgressTasks", label: i18n.statCards.inProgressTasks, color: "var(--accent)" },
  { key: "urgentTasks", label: i18n.statCards.urgentTasks, color: "var(--danger)" },
  { key: "riskTasks", label: i18n.statCards.riskTasks, color: "var(--danger)" },
  { key: "averageProgress", label: i18n.statCards.averageProgress, color: "var(--accent)" },
  { key: "dueSoonTasks", label: i18n.statCards.dueSoonTasks, color: "var(--danger)" },
  { key: "healthScore", label: i18n.statCards.healthScore, color: "var(--success)" },
];

export function StatCards({ stats }: StatCardsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {statConfig.map((cfg, i) => (
        <motion.div
          key={cfg.key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: i * 0.03 }}
          className="rounded-xl border p-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="text-2xl font-bold" style={{ color: cfg.color }}>
            {(stats as Record<string, number>)[cfg.key]}
          </div>
          <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
            {cfg.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
