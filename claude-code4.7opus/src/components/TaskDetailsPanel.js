import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import { priorities, riskLevels, statuses } from "../data";
import { t } from "../i18n";
import { EmptyState } from "./EmptyState";
const FIELD_ORDER = [
    "title",
    "description",
    "status",
    "priority",
    "assigneeId",
    "tags",
    "dueDate",
    "estimateHours",
    "progress",
    "riskLevel"
];
export function TaskDetailsPanel({ form, members, onEdit, onTouch, onSave, onCancel, onReset, onDelete }) {
    const draft = form.draftTask;
    const refMap = useRef({});
    const previousErrorsRef = useRef({});
    useEffect(() => {
        const prev = previousErrorsRef.current;
        const current = form.fieldErrors;
        const newErrorField = FIELD_ORDER.find((f) => current[f] && !prev[f]);
        if (newErrorField) {
            const el = refMap.current[newErrorField];
            if (el && typeof el.focus === "function") {
                el.focus();
            }
        }
        previousErrorsRef.current = current;
    }, [form.fieldErrors]);
    const showError = (field) => (form.touchedFields[field] || form.fieldErrors[field]) ?? false;
    const isInvalid = useMemo(() => {
        return Object.values(form.fieldErrors).some((v) => Boolean(v));
    }, [form.fieldErrors]);
    if (!draft) {
        return (_jsxs("div", { className: "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow)]", children: [_jsx("div", { className: "mb-2 text-sm font-semibold text-[var(--text)]", children: t.details.title }), _jsx(EmptyState, { title: t.details.selectPrompt })] }));
    }
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.2 }, className: "flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("div", { className: "text-xs uppercase tracking-wider text-[var(--muted)]", children: t.details.title }), _jsx("div", { className: "mt-1 text-sm font-semibold text-[var(--text)]", children: draft.title || "Untitled task" })] }), _jsx("span", { className: `rounded-full border px-2 py-0.5 text-[10px] font-medium ${form.isDirty
                            ? "border-[var(--warn)] text-[var(--warn)]"
                            : "border-[var(--border)] text-[var(--muted)]"}`, children: form.isDirty ? t.details.unsaved : t.details.noChanges })] }), _jsxs("div", { className: "grid grid-cols-1 gap-3", children: [_jsx(FieldShell, { label: t.details.fields.title, error: showError("title") ? form.fieldErrors.title : undefined, children: _jsx("input", { ref: (el) => (refMap.current.title = el), type: "text", value: draft.title, onChange: (e) => onEdit("title", e.target.value), onBlur: () => onTouch("title"), className: inputClass(showError("title") && form.fieldErrors.title), maxLength: 200, "aria-invalid": Boolean(form.fieldErrors.title) }) }), _jsx(FieldShell, { label: t.details.fields.description, error: showError("description") ? form.fieldErrors.description : undefined, children: _jsx("textarea", { ref: (el) => (refMap.current.description = el), value: draft.description, onChange: (e) => onEdit("description", e.target.value), onBlur: () => onTouch("description"), rows: 3, className: inputClass(showError("description") && form.fieldErrors.description), "aria-invalid": Boolean(form.fieldErrors.description) }) }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsx(FieldShell, { label: t.details.fields.status, children: _jsx("select", { ref: (el) => (refMap.current.status = el), value: draft.status, onChange: (e) => onEdit("status", e.target.value), className: inputClass(false), children: statuses.map((s) => (_jsx("option", { value: s, children: s }, s))) }) }), _jsx(FieldShell, { label: t.details.fields.priority, children: _jsx("select", { ref: (el) => (refMap.current.priority = el), value: draft.priority, onChange: (e) => onEdit("priority", e.target.value), className: inputClass(false), children: priorities.map((p) => (_jsx("option", { value: p, children: p }, p))) }) }), _jsx(FieldShell, { label: t.details.fields.assignee, error: showError("assigneeId") ? form.fieldErrors.assigneeId : undefined, children: _jsx("select", { ref: (el) => (refMap.current.assigneeId = el), value: draft.assigneeId, onChange: (e) => onEdit("assigneeId", e.target.value), onBlur: () => onTouch("assigneeId"), className: inputClass(showError("assigneeId") && form.fieldErrors.assigneeId), "aria-invalid": Boolean(form.fieldErrors.assigneeId), children: members.map((m) => (_jsxs("option", { value: m.id, children: [m.name, " \u00B7 ", m.role] }, m.id))) }) }), _jsx(FieldShell, { label: t.details.fields.riskLevel, children: _jsx("select", { ref: (el) => (refMap.current.riskLevel = el), value: draft.riskLevel, onChange: (e) => onEdit("riskLevel", e.target.value), className: inputClass(false), children: riskLevels.map((r) => (_jsx("option", { value: r, children: r }, r))) }) })] }), _jsx(FieldShell, { label: t.details.fields.tags, error: showError("tags") ? form.fieldErrors.tags : undefined, children: _jsx("input", { ref: (el) => (refMap.current.tags = el), type: "text", value: draft.tags.join(", "), onChange: (e) => onEdit("tags", e.target.value), onBlur: () => onTouch("tags"), className: inputClass(showError("tags") && form.fieldErrors.tags), "aria-invalid": Boolean(form.fieldErrors.tags), placeholder: "frontend, ai, launch" }) }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsx(FieldShell, { label: t.details.fields.dueDate, error: showError("dueDate") ? form.fieldErrors.dueDate : undefined, children: _jsx("input", { ref: (el) => (refMap.current.dueDate = el), type: "date", value: draft.dueDate, onChange: (e) => onEdit("dueDate", e.target.value), onBlur: () => onTouch("dueDate"), className: inputClass(showError("dueDate") && form.fieldErrors.dueDate), "aria-invalid": Boolean(form.fieldErrors.dueDate) }) }), _jsx(FieldShell, { label: t.details.fields.estimateHours, error: showError("estimateHours")
                                    ? form.fieldErrors.estimateHours
                                    : undefined, children: _jsx("input", { ref: (el) => (refMap.current.estimateHours = el), type: "number", min: 0, max: 200, step: 0.5, value: Number.isFinite(draft.estimateHours) ? draft.estimateHours : "", onChange: (e) => onEdit("estimateHours", e.target.value), onBlur: () => onTouch("estimateHours"), className: inputClass(showError("estimateHours") && form.fieldErrors.estimateHours), "aria-invalid": Boolean(form.fieldErrors.estimateHours) }) })] }), _jsx(FieldShell, { label: t.details.fields.progress, error: showError("progress") ? form.fieldErrors.progress : undefined, children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("input", { ref: (el) => (refMap.current.progress = el), type: "range", min: 0, max: 100, value: Number.isFinite(draft.progress)
                                        ? Math.max(0, Math.min(100, draft.progress))
                                        : 0, onChange: (e) => onEdit("progress", Number(e.target.value)), onBlur: () => onTouch("progress"), className: "w-full", "aria-invalid": Boolean(form.fieldErrors.progress) }), _jsx("input", { type: "number", min: 0, max: 100, value: Number.isFinite(draft.progress) ? draft.progress : "", onChange: (e) => onEdit("progress", e.target.value), onBlur: () => onTouch("progress"), className: `${inputClass(showError("progress") && form.fieldErrors.progress)} w-20`, "aria-label": t.details.fields.progress })] }) })] }), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3", children: [_jsx("button", { type: "button", onClick: onDelete, className: "rounded-lg border border-[var(--danger)] px-3 py-1.5 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger)] hover:text-white", children: t.details.deleteTask }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("button", { type: "button", onClick: onReset, disabled: !form.isDirty, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] disabled:opacity-50", children: t.details.reset }), _jsx("button", { type: "button", onClick: onCancel, disabled: !form.isDirty, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] disabled:opacity-50", children: t.details.cancel }), _jsx("button", { type: "button", onClick: onSave, disabled: !form.isDirty || isInvalid || form.isSubmitting, className: "rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white shadow hover:opacity-90 disabled:opacity-50", children: form.isSubmitting ? "Saving…" : t.details.saveChanges })] })] })] }));
}
function FieldShell({ label, error, children }) {
    return (_jsxs("label", { className: "flex flex-col gap-1 text-xs text-[var(--muted)]", children: [_jsx("span", { children: label }), children, error && (_jsx("span", { className: "text-[11px] text-[var(--danger)]", role: "alert", children: error }))] }));
}
function inputClass(hasError) {
    return [
        "w-full rounded-lg border bg-[var(--surface-soft)] px-2.5 py-2 text-xs text-[var(--text)] placeholder:text-[var(--muted)]",
        hasError ? "border-[var(--danger)]" : "border-[var(--border)]"
    ].join(" ");
}
export const __FIELD_ORDER__ = FIELD_ORDER;
