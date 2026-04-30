import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from "framer-motion";
const COLOR = {
    success: "border-[var(--success)] text-[var(--success)]",
    error: "border-[var(--danger)] text-[var(--danger)]",
    info: "border-[var(--accent)] text-[var(--accent)]"
};
export function Toast({ toast, onDismiss }) {
    return (_jsx("div", { className: "pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col gap-2", "aria-live": "polite", children: _jsx(AnimatePresence, { children: toast && (_jsx(motion.div, { initial: { opacity: 0, y: 20, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 10, scale: 0.96 }, transition: { duration: 0.18 }, className: `pointer-events-auto rounded-xl border bg-[var(--surface)] px-4 py-3 shadow-lg backdrop-blur ${COLOR[toast.type]}`, role: "status", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "text-sm font-medium text-[var(--text)]", children: toast.message }), _jsx("button", { type: "button", onClick: onDismiss, className: "text-xs text-[var(--muted)] hover:text-[var(--text)]", "aria-label": "Dismiss notification", children: "\u2715" })] }) }, toast.message + toast.type)) }) }));
}
