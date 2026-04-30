import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { t } from "../i18n";
export function ConfirmDialog({ state, onConfirm, onCancel }) {
    const confirmRef = useRef(null);
    useEffect(() => {
        if (!state)
            return;
        const previouslyFocused = document.activeElement;
        confirmRef.current?.focus();
        const handler = (e) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                onCancel();
            }
        };
        window.addEventListener("keydown", handler);
        return () => {
            window.removeEventListener("keydown", handler);
            previouslyFocused?.focus?.();
        };
    }, [state, onCancel]);
    return (_jsx(AnimatePresence, { children: state && (_jsx(motion.div, { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, role: "dialog", "aria-modal": "true", "aria-labelledby": "confirm-title", onClick: (e) => {
                if (e.target === e.currentTarget)
                    onCancel();
            }, children: _jsxs(motion.div, { initial: { scale: 0.95, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.97, opacity: 0 }, transition: { duration: 0.18 }, className: "w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl", children: [_jsx("h2", { id: "confirm-title", className: "text-lg font-semibold text-[var(--text)]", children: state.title }), _jsx("p", { className: "mt-2 text-sm text-[var(--muted)]", children: state.message }), _jsxs("div", { className: "mt-6 flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: onCancel, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:opacity-90", children: t.confirm.cancel }), _jsx("button", { ref: confirmRef, type: "button", onClick: onConfirm, className: "rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90", children: t.confirm.confirm })] })] }) })) }));
}
