import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { priorities, riskLevels, statuses } from "../data";
import { t } from "../i18n";
const SORT_OPTIONS = [
    { value: "dueDateAsc", labelKey: "sortDueDateAsc" },
    { value: "priorityDesc", labelKey: "sortPriorityDesc" },
    { value: "progressDesc", labelKey: "sortProgressDesc" },
    { value: "riskDesc", labelKey: "sortRiskDesc" },
    { value: "createdDesc", labelKey: "sortCreatedDesc" }
];
export function FiltersBar({ filters, sortKey, members, tasks, searchInputRef, onChange, onClear, onSortChange }) {
    const tagOptions = useMemo(() => {
        const set = new Set();
        tasks.forEach((task) => task.tags.forEach((tag) => set.add(tag)));
        return Array.from(set).sort();
    }, [tasks]);
    const inputClass = "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--muted)]";
    return (_jsx("div", { className: "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow)]", children: _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("label", { className: "sr-only", htmlFor: "filter-search", children: t.filters.search }), _jsx("input", { ref: searchInputRef, id: "filter-search", type: "search", placeholder: t.filters.search, value: filters.query, onChange: (e) => onChange({ query: e.target.value }), className: `${inputClass} min-w-[180px] flex-1 sm:max-w-[260px]`, "aria-label": t.filters.search }), _jsx(FilterSelect, { label: t.filters.status, value: filters.status, onChange: (v) => onChange({ status: v }), options: [
                        { value: "all", label: t.filters.all },
                        ...statuses.map((s) => ({ value: s, label: s }))
                    ] }), _jsx(FilterSelect, { label: t.filters.priority, value: filters.priority, onChange: (v) => onChange({ priority: v }), options: [
                        { value: "all", label: t.filters.all },
                        ...priorities.map((p) => ({ value: p, label: p }))
                    ] }), _jsx(FilterSelect, { label: t.filters.assignee, value: filters.assigneeId, onChange: (v) => onChange({ assigneeId: v }), options: [
                        { value: "all", label: t.filters.all },
                        ...members.map((m) => ({ value: m.id, label: m.name }))
                    ] }), _jsx(FilterSelect, { label: t.filters.risk, value: filters.riskLevel, onChange: (v) => onChange({ riskLevel: v }), options: [
                        { value: "all", label: t.filters.all },
                        ...riskLevels.map((r) => ({ value: r, label: r }))
                    ] }), tagOptions.length > 0 && (_jsx(FilterSelect, { label: t.filters.tag, value: filters.tag, onChange: (v) => onChange({ tag: v }), options: [
                        { value: "all", label: t.filters.all },
                        ...tagOptions.map((tag) => ({ value: tag, label: `#${tag}` }))
                    ] })), _jsx(FilterSelect, { label: t.filters.sort, value: sortKey, onChange: (v) => onSortChange(v), options: SORT_OPTIONS.map((opt) => ({
                        value: opt.value,
                        label: t.filters[opt.labelKey]
                    })) }), _jsx("button", { type: "button", onClick: onClear, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]", children: t.filters.clear })] }) }));
}
function FilterSelect({ label, value, onChange, options }) {
    return (_jsxs("label", { className: "flex items-center gap-1.5 text-xs text-[var(--muted)]", children: [_jsxs("span", { className: "hidden sm:inline", children: [label, ":"] }), _jsx("select", { value: value, onChange: (e) => onChange(e.target.value), "aria-label": label, className: "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-2 py-1.5 text-xs text-[var(--text)]", children: options.map((opt) => (_jsx("option", { value: opt.value, children: opt.label }, opt.value))) })] }));
}
