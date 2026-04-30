import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { ReactNode } from "react";
import { copy } from "../i18n";
import { useCommandCenter } from "../appContext";
import { EmptyState } from "./EmptyState";

const chartColors = ["#0284c7", "#059669", "#b45309", "#e11d48", "#7c3aed"];

function tooltipStyle() {
  return {
    background: "var(--surface-strong)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    color: "var(--text)"
  };
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="min-h-[20rem] rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-[var(--text)]">{title}</h3>
      {children}
    </article>
  );
}

export function ChartsPanel() {
  const { chartData, stats } = useCommandCenter();
  const empty = stats.totalTasks === 0;

  return (
    <section className="grid gap-4 lg:grid-cols-3" aria-label="Business charts">
      <ChartCard title={copy.charts.status}>
        {empty ? (
          <EmptyState title={copy.empty.charts} body={copy.empty.body} compact />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData.statusData}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} interval={0} />
              <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle()} cursor={{ fill: "var(--accent-soft)" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="var(--accent)" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
      <ChartCard title={copy.charts.priority}>
        {empty ? (
          <EmptyState title={copy.empty.charts} body={copy.empty.body} compact />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Tooltip contentStyle={tooltipStyle()} />
              <Pie data={chartData.priorityData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={3}>
                {chartData.priorityData.map((entry, index) => (
                  <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
      <ChartCard title={copy.charts.workload}>
        {empty ? (
          <EmptyState title={copy.empty.charts} body={copy.empty.body} compact />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData.workloadData} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid stroke="var(--border)" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fill: "var(--muted)", fontSize: 11 }} width={96} />
              <Tooltip contentStyle={tooltipStyle()} cursor={{ fill: "var(--accent-soft)" }} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="var(--success)" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </section>
  );
}
