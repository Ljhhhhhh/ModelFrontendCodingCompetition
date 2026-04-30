import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { Task, Member, ThemeMode } from "../types";
import { getChartData } from "../selectors";
import { t } from "../i18n";

type Props = {
  tasks: Task[];
  members: Member[];
  theme: ThemeMode;
};

const STATUS_COLORS = {
  Backlog: "#94a3b8",
  Todo: "#64748b",
  "In Progress": "#0284c7",
  Review: "#7c3aed",
  Done: "#059669",
};

const PRIORITY_COLORS = {
  Low: "#64748b",
  Medium: "#0891b2",
  High: "#d97706",
  Urgent: "#e11d48",
};

export default function ChartsPanel({ tasks, members, theme }: Props) {
  const chartData = useMemo(() => getChartData(tasks), [tasks]);
  const textColor = theme === "dark" ? "#94a3b8" : "#64748b";
  const gridColor = theme === "dark" ? "rgba(148,163,184,0.15)" : "rgba(15,23,42,0.08)";

  const statusData = Object.entries(chartData.statusDist).map(([name, value]) => ({
    name,
    value,
  }));

  const priorityData = Object.entries(chartData.priorityDist).map(([name, value]) => ({
    name,
    value,
  }));

  const memberData = Object.entries(chartData.memberLoad).map(([id, value]) => {
    const member = members.find((m) => m.id === id);
    return { name: member?.name || id, value };
  });

  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <p className="text-[var(--muted)]">No data to display</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Status Distribution */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--text)] mb-3">{t.charts.statusDist}</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={statusData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: textColor }} />
            <YAxis tick={{ fontSize: 11, fill: textColor }} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: theme === "dark" ? "#1e293b" : "#fff",
                border: `1px solid ${theme === "dark" ? "rgba(148,163,184,0.2)" : "rgba(15,23,42,0.12)"}`,
                borderRadius: "0.75rem",
                fontSize: 12,
              }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {statusData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Priority Distribution */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--text)] mb-3">{t.charts.priorityDist}</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={priorityData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {priorityData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={PRIORITY_COLORS[entry.name as keyof typeof PRIORITY_COLORS]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: theme === "dark" ? "#1e293b" : "#fff",
                border: `1px solid ${theme === "dark" ? "rgba(148,163,184,0.2)" : "rgba(15,23,42,0.12)"}`,
                borderRadius: "0.75rem",
                fontSize: 12,
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 11 }}
              formatter={(value: string) => (
                <span style={{ color: textColor }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Member Workload */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--text)] mb-3">{t.charts.memberLoad}</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={memberData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis type="number" tick={{ fontSize: 11, fill: textColor }} allowDecimals={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: textColor }} width={80} />
            <Tooltip
              contentStyle={{
                backgroundColor: theme === "dark" ? "#1e293b" : "#fff",
                border: `1px solid ${theme === "dark" ? "rgba(148,163,184,0.2)" : "rgba(15,23,42,0.12)"}`,
                borderRadius: "0.75rem",
                fontSize: 12,
              }}
            />
            <Bar dataKey="value" fill="var(--accent)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
