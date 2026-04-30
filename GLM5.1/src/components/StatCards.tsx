import React from 'react';
import { motion } from 'framer-motion';
import type { DashboardStats } from '../selectors';
import t from '../i18n';

type StatCardsProps = {
  stats: DashboardStats;
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05 },
  }),
};

export default function StatCards({ stats }: StatCardsProps) {
  const cards = [
    { label: t.statCards.totalTasks, value: stats.totalTasks, color: 'var(--accent)' },
    { label: t.statCards.doneTasks, value: stats.doneTasks, color: 'var(--success)' },
    { label: t.statCards.inProgress, value: stats.inProgressTasks, color: 'var(--warning)' },
    { label: t.statCards.urgent, value: stats.urgentTasks, color: 'var(--danger)' },
    { label: t.statCards.atRisk, value: stats.riskTasks, color: 'var(--danger)' },
    { label: t.statCards.dueSoon, value: stats.dueSoonTasks, color: 'var(--warning)' },
    { label: t.statCards.averageProgress, value: `${stats.averageProgress}%`, color: 'var(--accent)' },
    { label: t.statCards.healthScore, value: stats.healthScore, color: stats.healthScore >= 70 ? 'var(--success)' : stats.healthScore >= 40 ? 'var(--warning)' : 'var(--danger)' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          custom={i}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]"
        >
          <div className="text-xs text-[var(--muted)] mb-1">{card.label}</div>
          <div className="text-2xl font-bold" style={{ color: card.color }}>
            {card.value}
          </div>
        </motion.div>
      ))}
    </div>
  );
}