import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
const PRIORITY_DOT = {
    Low: "var(--muted)",
    Medium: "var(--accent)",
    High: "var(--warn)",
    Urgent: "var(--danger)"
};
const RISK_BADGE = {
    Normal: "border-transparent bg-[var(--chip-bg)] text-[var(--muted)]",
    "At Risk": "border-[var(--warn)] text-[var(--warn)]",
    Blocked: "border-[var(--danger)] text-[var(--danger)]"
};
const RISK_SYMBOL = {
    Normal: "●",
    "At Risk": "▲",
    Blocked: "■"
};
export function TaskCard({ task, assignee, isSelected, onSelect }) {
    return (_jsxs(motion.button, { type: "button", onClick: () => onSelect(task.id), layout: true, whileHover: { y: -2 }, whileTap: { scale: 0.99 }, transition: { type: "spring", stiffness: 280, damping: 22 }, className: `group w-full rounded-xl border bg-[var(--surface)] p-3 text-left shadow-[var(--shadow)] transition-colors ${isSelected
            ? "border-[var(--accent)] ring-1 ring-[var(--accent)]"
            : "border-[var(--border)] hover:border-[var(--accent)]"}`, "aria-pressed": isSelected, children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { "aria-hidden": "true", className: "inline-block h-2 w-2 rounded-full", style: { background: PRIORITY_DOT[task.priority] } }), _jsx("span", { className: "text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]", children: task.priority })] }), _jsxs("span", { className: `rounded-full border px-2 py-0.5 text-[10px] font-medium ${RISK_BADGE[task.riskLevel]}`, "aria-label": `Risk: ${task.riskLevel}`, children: [RISK_SYMBOL[task.riskLevel], " ", task.riskLevel] })] }), _jsx("div", { className: "mt-2 text-sm font-semibold leading-snug text-[var(--text)]", children: task.title }), task.tags.length > 0 && (_jsx("div", { className: "mt-2 flex flex-wrap gap-1", children: task.tags.slice(0, 4).map((tag) => (_jsxs("span", { className: "rounded-full bg-[var(--chip-bg)] px-2 py-0.5 text-[10px] text-[var(--muted)]", children: ["#", tag] }, tag))) })), _jsxs("div", { className: "mt-3", children: [_jsx("div", { className: "h-1.5 w-full overflow-hidden rounded-full bg-[var(--chip-bg)]", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": task.progress, "aria-label": `Progress ${task.progress}%`, children: _jsx("div", { className: "h-full rounded-full bg-[var(--accent)]", style: { width: `${Math.max(0, Math.min(100, task.progress))}%` } }) }), _jsxs("div", { className: "mt-1 flex items-center justify-between text-[10px] text-[var(--muted)]", children: [_jsxs("span", { children: [task.progress, "%"] }), _jsxs("span", { children: ["Due ", task.dueDate] })] })] }), _jsxs("div", { className: "mt-2 flex items-center justify-between text-[11px] text-[var(--muted)]", children: [_jsxs("span", { children: ["\uD83D\uDC64 ", assignee?.name ?? "Unassigned"] }), _jsxs("span", { children: [task.estimateHours, "h"] })] })] }));
}
