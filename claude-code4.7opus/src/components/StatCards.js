import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { t } from "../i18n";
const cards = [
    { key: "totalTasks", label: t.stats.total, accent: "var(--accent)" },
    { key: "doneTasks", label: t.stats.done, accent: "var(--success)" },
    { key: "inProgressTasks", label: t.stats.inProgress, accent: "var(--accent)" },
    { key: "urgentTasks", label: t.stats.urgent, accent: "var(--danger)" },
    { key: "riskTasks", label: t.stats.risk, accent: "var(--warn)" },
    { key: "healthScore", label: t.stats.health, accent: "var(--success)", suffix: "" }
];
export function StatCards({ stats }) {
    return (_jsx("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6", role: "group", "aria-label": "Project statistics", children: cards.map((card, idx) => {
            const value = stats[card.key];
            return (_jsxs(motion.div, { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: idx * 0.04 }, className: "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]", children: [_jsx("div", { className: "text-xs uppercase tracking-wide text-[var(--muted)]", children: card.label }), _jsxs("div", { className: "mt-2 flex items-baseline gap-2", children: [_jsx("div", { className: "text-2xl font-bold leading-none", style: { color: card.accent }, children: value }), card.key === "healthScore" && (_jsx("div", { className: "text-xs text-[var(--muted)]", children: "/ 100" }))] }), _jsx("div", { className: "mt-2 text-[11px] text-[var(--muted)]", children: card.key === "healthScore"
                            ? `${t.stats.averageProgress}: ${stats.averageProgress}% · ${t.stats.dueSoon}: ${stats.dueSoonTasks}`
                            : null })] }, card.key));
        }) }));
}
