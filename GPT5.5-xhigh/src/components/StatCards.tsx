import { motion, useReducedMotion } from "framer-motion";
import { copy } from "../i18n";
import { useCommandCenter } from "../appContext";

export function StatCards() {
  const { stats } = useCommandCenter();
  const reduceMotion = useReducedMotion();
  const cards = [
    { label: copy.stats.totalTasks, value: stats.totalTasks, meta: `${stats.dueSoonTasks} due soon` },
    { label: copy.stats.doneTasks, value: stats.doneTasks, meta: "Completed work" },
    { label: copy.stats.inProgressTasks, value: stats.inProgressTasks, meta: "Active execution" },
    { label: copy.stats.urgentTasks, value: stats.urgentTasks, meta: "Priority pressure" },
    { label: copy.stats.riskTasks, value: stats.riskTasks, meta: "At risk or blocked" },
    { label: copy.stats.healthScore, value: `${stats.healthScore}`, meta: `${stats.averageProgress}% average progress` }
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" aria-label="Dashboard statistics">
      {cards.map((card, index) => (
        <motion.article
          key={card.label}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduceMotion ? 0 : index * 0.03 }}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">{card.label}</p>
          <p className="mt-3 text-3xl font-bold text-[var(--text)]">{card.value}</p>
          <p className="mt-2 text-xs text-[var(--muted)]">{card.meta}</p>
        </motion.article>
      ))}
    </section>
  );
}
