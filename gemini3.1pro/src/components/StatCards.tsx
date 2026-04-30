import React, { useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { getFilteredTasks, getDashboardStats } from '../selectors';
import { i18n } from '../i18n';
import { CheckCircle2, AlertTriangle, AlertOctagon, ListTodo, TrendingUp, CalendarClock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StatCards() {
  const { state } = useContext(AppContext);
  
  const filteredTasks = useMemo(() => getFilteredTasks(state.tasks, state.filters), [state.tasks, state.filters]);
  const stats = useMemo(() => getDashboardStats(filteredTasks), [filteredTasks]);

  const cards = [
    { title: i18n.stats.health, value: stats.healthScore, icon: TrendingUp, color: 'text-blue-500' },
    { title: i18n.stats.total, value: stats.totalTasks, icon: ListTodo, color: 'text-[var(--text)]' },
    { title: "Done", value: stats.doneTasks, icon: CheckCircle2, color: 'text-[var(--success)]' },
    { title: i18n.stats.urgent, value: stats.urgentTasks, icon: AlertTriangle, color: 'text-orange-500' },
    { title: i18n.stats.atRisk, value: stats.riskTasks, icon: AlertOctagon, color: 'text-[var(--danger)]' },
    { title: i18n.stats.dueSoon, value: stats.dueSoonTasks, icon: CalendarClock, color: 'text-purple-500' },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      {cards.map((card, idx) => (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          key={card.title}
          className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--muted)]">{card.title}</span>
            <card.icon size={18} className={card.color} />
          </div>
          <span className="text-3xl font-bold text-[var(--text)]">{card.value}</span>
        </motion.div>
      ))}
    </div>
  );
}
