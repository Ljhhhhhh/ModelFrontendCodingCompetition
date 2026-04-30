import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { t } from "../i18n";
import { EmptyState } from "./EmptyState";
const TYPE_COLOR = {
    create: "var(--accent)",
    update: "var(--accent)",
    status: "var(--success)",
    delete: "var(--danger)",
    save: "var(--success)",
    import: "var(--accent)",
    reset: "var(--warn)",
    error: "var(--danger)"
};
function formatRelative(timestamp) {
    try {
        const date = new Date(timestamp);
        if (Number.isNaN(date.getTime()))
            return timestamp;
        return date.toLocaleString();
    }
    catch {
        return timestamp;
    }
}
export function ActivityLog({ logs }) {
    return (_jsxs("section", { className: "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]", children: [_jsxs("div", { className: "mb-2 flex items-center justify-between", children: [_jsx("h2", { className: "text-sm font-semibold text-[var(--text)]", children: "Activity Log" }), _jsxs("span", { className: "text-xs text-[var(--muted)]", children: [logs.length, " entries"] })] }), logs.length === 0 ? (_jsx(EmptyState, { title: t.empty.noLogs })) : (_jsx("ul", { className: "max-h-64 space-y-2 overflow-y-auto pr-1", children: logs.slice(0, 40).map((log) => (_jsxs(motion.li, { initial: { opacity: 0, x: -4 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.15 }, className: "flex items-start gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] p-2 text-xs", children: [_jsx("span", { "aria-hidden": "true", className: "mt-1 inline-block h-2 w-2 flex-shrink-0 rounded-full", style: { background: TYPE_COLOR[log.type] } }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("div", { className: "text-[var(--text)]", children: log.message }), log.taskTitle && (_jsxs("div", { className: "text-[var(--muted)]", children: ["\u21B3 ", log.taskTitle] }))] }), _jsx("div", { className: "flex-shrink-0 text-[10px] text-[var(--muted)]", children: formatRelative(log.timestamp) })] }, log.id))) }))] }));
}
