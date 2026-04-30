import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { t } from "../i18n";
import { EmptyState } from "./EmptyState";
const PRIORITY_COLORS = ["#94a3b8", "#38bdf8", "#f59e0b", "#fb7185"];
const STATUS_COLOR = "var(--accent)";
const MEMBER_COLOR = "#34d399";
function ChartShell({ title, isEmpty, children }) {
    return (_jsxs("div", { className: "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]", children: [_jsx("div", { className: "mb-2 flex items-center justify-between", children: _jsx("div", { className: "text-sm font-semibold text-[var(--text)]", children: title }) }), _jsx("div", { className: "h-[180px]", children: isEmpty ? (_jsx(EmptyState, { title: t.charts.empty })) : (children) })] }));
}
export function ChartsPanel({ data }) {
    const statusEmpty = data.byStatus.every((d) => d.value === 0);
    const priorityEmpty = data.byPriority.every((d) => d.value === 0);
    const memberEmpty = data.byMember.every((d) => d.value === 0);
    const summary = `Status counts: ${data.byStatus
        .map((d) => `${d.name} ${d.value}`)
        .join(", ")}. Priority counts: ${data.byPriority
        .map((d) => `${d.name} ${d.value}`)
        .join(", ")}. Member load: ${data.byMember
        .map((d) => `${d.name} ${d.value}`)
        .join(", ")}.`;
    return (_jsxs("div", { className: "flex h-full flex-col gap-3", children: [_jsx(ChartShell, { title: t.charts.statusDistribution, isEmpty: statusEmpty, children: _jsx(ResponsiveContainer, { children: _jsxs(BarChart, { data: data.byStatus, margin: { top: 8, right: 12, left: -10, bottom: 0 }, children: [_jsx(CartesianGrid, { stroke: "var(--border)", strokeDasharray: "3 3" }), _jsx(XAxis, { dataKey: "name", stroke: "var(--muted)", fontSize: 10, tickLine: false }), _jsx(YAxis, { allowDecimals: false, stroke: "var(--muted)", fontSize: 10, tickLine: false, axisLine: false }), _jsx(Tooltip, { contentStyle: {
                                    background: "var(--surface)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 8,
                                    color: "var(--text)"
                                } }), _jsx(Bar, { dataKey: "value", fill: STATUS_COLOR, radius: [6, 6, 0, 0] })] }) }) }), _jsx(ChartShell, { title: t.charts.priorityDistribution, isEmpty: priorityEmpty, children: _jsx(ResponsiveContainer, { children: _jsxs(PieChart, { children: [_jsx(Tooltip, { contentStyle: {
                                    background: "var(--surface)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 8,
                                    color: "var(--text)"
                                } }), _jsx(Pie, { data: data.byPriority.filter((d) => d.value > 0), dataKey: "value", nameKey: "name", innerRadius: 36, outerRadius: 60, paddingAngle: 2, children: data.byPriority.map((entry, index) => (_jsx(Cell, { fill: PRIORITY_COLORS[index % PRIORITY_COLORS.length] }, entry.name))) }), _jsx(Legend, { verticalAlign: "bottom", height: 24, wrapperStyle: { color: "var(--muted)", fontSize: 11 } })] }) }) }), _jsx(ChartShell, { title: t.charts.memberLoad, isEmpty: memberEmpty, children: _jsx(ResponsiveContainer, { children: _jsxs(BarChart, { data: data.byMember, layout: "vertical", margin: { top: 4, right: 16, left: 0, bottom: 0 }, children: [_jsx(CartesianGrid, { stroke: "var(--border)", strokeDasharray: "3 3" }), _jsx(XAxis, { type: "number", allowDecimals: false, stroke: "var(--muted)", fontSize: 10, tickLine: false, axisLine: false }), _jsx(YAxis, { type: "category", dataKey: "name", stroke: "var(--muted)", fontSize: 10, width: 80, tickLine: false, axisLine: false }), _jsx(Tooltip, { contentStyle: {
                                    background: "var(--surface)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 8,
                                    color: "var(--text)"
                                } }), _jsx(Bar, { dataKey: "value", fill: MEMBER_COLOR, radius: [0, 6, 6, 0] })] }) }) }), _jsx("span", { className: "sr-only", "aria-label": t.charts.summary, children: summary })] }));
}
