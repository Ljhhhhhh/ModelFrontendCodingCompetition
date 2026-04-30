import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { t } from "../i18n";
function StatusBadge({ loadStatus, saveStatus }) {
    let label = t.header.statusIdle;
    let color = "var(--success)";
    if (loadStatus === "loading") {
        label = t.header.statusLoading;
        color = "var(--accent)";
    }
    else if (loadStatus === "error") {
        label = t.header.statusError;
        color = "var(--danger)";
    }
    else if (saveStatus === "loading") {
        label = t.header.saving;
        color = "var(--accent)";
    }
    else if (saveStatus === "success") {
        label = t.header.saved;
        color = "var(--success)";
    }
    else if (saveStatus === "error") {
        label = t.header.saveFailed;
        color = "var(--danger)";
    }
    return (_jsxs("div", { className: "flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-xs", role: "status", "aria-live": "polite", children: [_jsx("span", { className: "inline-block h-2 w-2 rounded-full", style: { background: color }, "aria-hidden": "true" }), _jsx("span", { className: "text-[var(--muted)]", children: label })] }));
}
export function Header({ theme, loadStatus, saveStatus, onSave, onExport, onImportClick, onReset, onCreateTask, onToggleTheme }) {
    return (_jsx(motion.header, { initial: { opacity: 0, y: -8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25 }, className: "sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur", children: _jsxs("div", { className: "mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4 md:px-6", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-sm font-bold text-white shadow", "aria-hidden": "true", children: "AI" }), _jsxs("div", { className: "leading-tight", children: [_jsx("div", { className: "text-sm font-semibold text-[var(--text)]", children: t.app.productName }), _jsx("div", { className: "text-xs text-[var(--muted)]", children: t.app.projectName })] }), _jsx("div", { className: "hidden md:block", children: _jsx(StatusBadge, { loadStatus: loadStatus, saveStatus: saveStatus }) })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("div", { className: "md:hidden", children: _jsx(StatusBadge, { loadStatus: loadStatus, saveStatus: saveStatus }) }), _jsxs("button", { type: "button", onClick: onCreateTask, className: "rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white shadow hover:opacity-90", children: ["+ ", t.header.newTask] }), _jsx("button", { type: "button", onClick: onSave, disabled: saveStatus === "loading", className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90 disabled:opacity-50", "aria-keyshortcuts": "Control+S Meta+S", children: saveStatus === "loading" ? t.header.saving : t.header.save }), _jsx("button", { type: "button", onClick: onExport, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90", children: t.header.export }), _jsx("button", { type: "button", onClick: onImportClick, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90", children: t.header.import }), _jsx("button", { type: "button", onClick: onReset, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90", children: t.header.reset }), _jsx("button", { type: "button", onClick: onToggleTheme, "aria-label": t.header.toggleTheme, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90", children: theme === "dark" ? "☀ " + t.header.themeLight : "☾ " + t.header.themeDark })] })] }) }));
}
