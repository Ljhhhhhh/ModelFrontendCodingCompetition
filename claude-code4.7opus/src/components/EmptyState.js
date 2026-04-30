import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function EmptyState({ title, message, icon, action }) {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-soft)] p-8 text-center", children: [_jsx("div", { "aria-hidden": "true", className: "text-3xl", style: { color: "var(--muted)" }, children: icon ?? "✨" }), _jsx("div", { className: "text-sm font-semibold text-[var(--text)]", children: title }), message && (_jsx("div", { className: "max-w-sm text-xs text-[var(--muted)]", children: message })), action] }));
}
