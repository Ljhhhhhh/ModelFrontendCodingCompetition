import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { i18n } from "../i18n";
import { EmptyState } from "./EmptyState";

interface ChartsPanelProps {
  data: {
    statusDistribution: { name: string; value: number }[];
    priorityDistribution: { name: string; value: number }[];
    memberWorkload: { name: string; tasks: number }[];
  };
}

const statusColors = ["#94a3b8", "#60a5fa", "#f59e0b", "#8b5cf6", "#059669"];
const priorityColors = ["#94a3b8", "#60a5fa", "#f59e0b", "#e11d48"];

export function ChartsPanel({ data }: ChartsPanelProps) {
  const hasData = data.statusDistribution.some((d) => d.value > 0);

  if (!hasData) {
    return (
      <div className="rounded-2xl border p-6" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <EmptyState message={i18n.emptyState.noChartData} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <h3 className="font-semibold text-sm mb-3" style={{ color: "var(--text)" }}>
          {i18n.charts.statusDistribution}
        </h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data.statusDistribution}>
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--muted)" }} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted)" }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
              labelStyle={{ color: "var(--text)" }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.statusDistribution.map((_, i) => (
                <Cell key={i} fill={statusColors[i % statusColors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <h3 className="font-semibold text-sm mb-3" style={{ color: "var(--text)" }}>
          {i18n.charts.priorityDistribution}
        </h3>
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={data.priorityDistribution}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={60}
              innerRadius={30}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {data.priorityDistribution.map((_, i) => (
                <Cell key={i} fill={priorityColors[i % priorityColors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <h3 className="font-semibold text-sm mb-3" style={{ color: "var(--text)" }}>
          {i18n.charts.memberWorkload}
        </h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data.memberWorkload}>
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--muted)" }} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted)" }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
              labelStyle={{ color: "var(--text)" }}
            />
            <Bar dataKey="tasks" fill="var(--accent)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
