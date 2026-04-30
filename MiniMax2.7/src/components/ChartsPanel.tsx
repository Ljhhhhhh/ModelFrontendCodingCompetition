import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { useAppContext } from "../App";
import { getChartData } from "../selectors";
import { i18n } from "../i18n";
import { motion } from "framer-motion";

const PRIORITY_COLORS = ["#94a3b8", "#38bdf8", "#d97706", "#e11d48"];

export default function ChartsPanel() {
  const { state } = useAppContext();
  const chartData = getChartData(state.tasks);

  const hasData = chartData.statusDistribution.some(d => d.value > 0);

  if (!hasData) {
    return (
      <div className="card p-6 h-[400px] flex items-center justify-center">
        <p className="text-[var(--muted)]">No chart data available</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
      className="card p-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text)] mb-4">{i18n.charts.statusDistribution}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData.statusDistribution}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--muted)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted)" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px"
                }}
              />
              <Bar dataKey="value" fill="#0284c7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--text)] mb-4">{i18n.charts.priorityDistribution}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={chartData.priorityDistribution}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.priorityDistribution.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[index % PRIORITY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px"
                }}
              />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--text)] mb-4">{i18n.charts.memberWorkload}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData.memberWorkload} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10, fill: "var(--muted)" }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: "var(--muted)" }} width={60} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px"
                }}
              />
              <Bar dataKey="tasks" fill="#7c3aed" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}