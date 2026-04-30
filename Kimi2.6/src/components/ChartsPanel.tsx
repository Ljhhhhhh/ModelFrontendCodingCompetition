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
import { i18n } from "../i18n";
import EmptyState from "./EmptyState";
import { useAppContext } from "../App";

const STATUS_COLORS = ["#64748b", "#3b82f6", "#f59e0b", "#a855f7", "#10b981"];
const PRIORITY_COLORS = ["#10b981", "#f59e0b", "#f97316", "#ef4444"];
const MEMBER_COLORS = ["#0ea5e9", "#8b5cf6", "#ec4899", "#14b8a6"];

export default function ChartsPanel({
  data,
}: {
  data: ReturnType<typeof import("../selectors").getChartData>;
}) {
  const { state } = useAppContext();
  const isDark = state.theme === "dark";
  const textColor = isDark ? "#e5eefc" : "#172033";
  const gridColor = isDark ? "rgba(148,163,184,0.15)" : "rgba(15,23,42,0.08)";

  const { statusDistribution, priorityDistribution, memberWorkload } = data;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h2 className="text-sm font-semibold mb-4">{i18n.charts.statusDistribution}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Status Bar Chart */}
        <div className="h-64">
          <h3 className="text-xs font-medium text-[var(--muted)] mb-2">{i18n.charts.statusDistribution}</h3>
          {statusDistribution.length === 0 ? (
            <EmptyState title={i18n.emptyState.noChartData} />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" tick={{ fill: textColor, fontSize: 10 }} />
                <YAxis tick={{ fill: textColor, fontSize: 10 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#fff",
                    border: `1px solid ${gridColor}`,
                    borderRadius: "0.5rem",
                    color: textColor,
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {statusDistribution.map((_, i) => (
                    <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Priority Pie Chart */}
        <div className="h-64">
          <h3 className="text-xs font-medium text-[var(--muted)] mb-2">{i18n.charts.priorityDistribution}</h3>
          {priorityDistribution.length === 0 ? (
            <EmptyState title={i18n.emptyState.noChartData} />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={4}
                >
                  {priorityDistribution.map((_, i) => (
                    <Cell key={i} fill={PRIORITY_COLORS[i % PRIORITY_COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 10, color: textColor }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#fff",
                    border: `1px solid ${gridColor}`,
                    borderRadius: "0.5rem",
                    color: textColor,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Member Workload Bar Chart */}
        <div className="h-64">
          <h3 className="text-xs font-medium text-[var(--muted)] mb-2">{i18n.charts.memberWorkload}</h3>
          {memberWorkload.every((m) => m.value === 0) ? (
            <EmptyState title={i18n.emptyState.noChartData} />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memberWorkload} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" tick={{ fill: textColor, fontSize: 10 }} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: textColor, fontSize: 10 }} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#fff",
                    border: `1px solid ${gridColor}`,
                    borderRadius: "0.5rem",
                    color: textColor,
                  }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {memberWorkload.map((_, i) => (
                    <Cell key={i} fill={MEMBER_COLORS[i % MEMBER_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
