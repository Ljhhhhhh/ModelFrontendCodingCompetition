import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { statuses } from "../data";
import { t } from "../i18n";
import { EmptyState } from "./EmptyState";
import { TaskCard } from "./TaskCard";
const COLUMN_TINT = {
    Backlog: "border-slate-400/30",
    Todo: "border-sky-400/30",
    "In Progress": "border-amber-400/40",
    Review: "border-violet-400/40",
    Done: "border-emerald-400/40"
};
export function KanbanBoard({ tasks, members, selectedTaskId, onSelectTask }) {
    const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
    const grouped = useMemo(() => {
        const m = {
            Backlog: [],
            Todo: [],
            "In Progress": [],
            Review: [],
            Done: []
        };
        for (const task of tasks)
            m[task.status].push(task);
        return m;
    }, [tasks]);
    const totalTasks = tasks.length;
    return (_jsxs("div", { className: "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow)]", children: [_jsxs("div", { className: "mb-3 flex items-center justify-between", children: [_jsx("div", { className: "text-sm font-semibold text-[var(--text)]", children: t.kanban.title }), _jsxs("div", { className: "text-xs text-[var(--muted)]", children: [totalTasks, " ", totalTasks === 1 ? "task" : "tasks"] })] }), totalTasks === 0 ? (_jsx(EmptyState, { title: t.empty.noFilteredTasks, message: "Try adjusting filters or creating a new task." })) : (_jsx("div", { className: "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5", children: statuses.map((status) => {
                    const columnTasks = grouped[status];
                    return (_jsxs("section", { "aria-label": status, className: `flex min-h-[160px] flex-col gap-2 rounded-xl border-t-2 bg-[var(--surface-soft)] p-2 ${COLUMN_TINT[status]}`, children: [_jsxs("header", { className: "flex items-center justify-between px-1", children: [_jsx("span", { className: "text-xs font-semibold uppercase tracking-wider text-[var(--muted)]", children: status }), _jsx("span", { className: "text-[10px] text-[var(--muted)]", children: t.kanban.columnTaskCount(columnTasks.length) })] }), _jsx("div", { className: "flex flex-col gap-2", children: columnTasks.length === 0 ? (_jsx("div", { className: "rounded-lg border border-dashed border-[var(--border)] p-3 text-center text-[11px] text-[var(--muted)]", children: t.kanban.empty })) : (columnTasks.map((task) => (_jsx(TaskCard, { task: task, assignee: memberMap.get(task.assigneeId), isSelected: task.id === selectedTaskId, onSelect: onSelectTask }, task.id)))) })] }, status));
                }) }))] }));
}
