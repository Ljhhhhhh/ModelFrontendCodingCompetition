import React from "react";
import { motion } from "framer-motion";
import { t } from "../i18n";

type Stats = {
  totalTasks: number;
  doneTasks: number;
  inProgressTasks: number;
  urgentTasks: number;
  riskTasks: number;
  averageProgress: number;
  dueSoonTasks: number;
  healthScore: number;
};

type Props = { stats: Stats };

const cards = [
  { key: "totalTasks", label: () => t.stats.totalTasks, color: "var(--accent)", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
  { key: "doneTasks", label: () => t.stats.doneTasks, color: "var(--success)", icon: "M5 13l4 4L19 7" },
  { key: "inProgressTasks", label: () => t.stats.inProgress, color: "var(--accent)", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
  { key: "urgentTasks", label: () => t.stats.urgentTasks, color: "var(--danger)", icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" },
  { key: "riskTasks", label: () => t.stats.riskTasks, color: "var(--warning)", icon: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { key: "healthScore", label: () => t.stats.healthScore, color: "var(--success)", icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" },
] as const;

export default function StatCards({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((card, i) => (
        <motion.div
          key={card.key}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.05 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${card.color}18` }}
            >
              <svg className="w-4 h-4" style={{ color: card.color }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-bold text-[var(--text)]">
            {stats[card.key as keyof Stats]}
          </p>
          <p className="text-xs text-[var(--muted)] mt-0.5">{card.label()}</p>
        </motion.div>
      ))}
    </div>
  );
}
