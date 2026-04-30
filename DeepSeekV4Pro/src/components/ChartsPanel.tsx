import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { DICT } from "../i18n";
import EmptyState from "./EmptyState";

type ChartData = {
  statusDistribution: { name: string; count: number }[];
  priorityDistribution: { name: string; value: number }[];
  memberLoad: { name: string; count: number }[];
};

const STATUS_COLORS: Record<string, string> = {
  Backlog: "#94a3b8",
  Todo: "#3b82f6",
  "In Progress": "#f59e0b",
  Review: "#8b5cf6",
  Done: "#22c55e",
};

const PRIORITY_COLORS: Record<string, string> = {
  Low: "#94a3b8",
  Medium: "#3b82f6",
  High: "#f59e0b",
  Urgent: "#ef4444",
};

type ChartsPanelProps = {
  data: ChartData;
  memberMap: Record<string, string>;
};

export default function ChartsPanel({ data, memberMap }: ChartsPanelProps) {
  const totalTasks = data.statusDistribution.reduce((s, i) => s + i.count, 0);

  if (totalTasks === 0) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 h-full">
        <EmptyState message={DICT.empty.noChartData} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {/* Status Distribution Bar Chart */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
        <h3 className="text-xs font-semibold text-[var(--text)] uppercase tracking-wide mb-3">
          {DICT.charts.statusDistribution}
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data.statusDistribution} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: "var(--muted)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "var(--muted)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "12px",
                color: "var(--text)",
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.statusDistribution.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#94a3b8"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Priority Pie Chart */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
        <h3 className="text-xs font-semibold text-[var(--text)] uppercase tracking-wide mb-3">
          {DICT.charts.priorityDistribution}
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={data.priorityDistribution}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
            >
              {data.priorityDistribution.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={PRIORITY_COLORS[entry.name] || "#94a3b8"}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "12px",
                color: "var(--text)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-2">
          {data.priorityDistribution.map((entry) => (
            <div key={entry.name} className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: PRIORITY_COLORS[entry.name] || "#94a3b8" }}
              />
              <span className="text-[10px] text-[var(--muted)]">
                {entry.name} ({entry.value})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Member Load Bar Chart */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
        <h3 className="text-xs font-semibold text-[var(--text)] uppercase tracking-wide mb-3">
          {DICT.charts.memberLoad}
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart
            data={data.memberLoad.map((m) => ({
              ...m,
              name: memberMap[m.name] || m.name,
            }))}
            layout="vertical"
            margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: "var(--muted)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 10, fill: "var(--muted)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              width={80}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "12px",
                color: "var(--text)",
              }}
            />
            <Bar dataKey="count" fill="var(--accent)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
