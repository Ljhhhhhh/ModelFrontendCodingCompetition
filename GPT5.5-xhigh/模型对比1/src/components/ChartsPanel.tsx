import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { ChartData } from "../types";
import { PRIORITY_META, RISK_META, STATUS_META } from "../lib/constants";

interface ChartsPanelProps {
  data: ChartData;
  taskCount: number;
}

export function ChartsPanel({ data, taskCount }: ChartsPanelProps) {
  if (taskCount === 0) {
    return (
      <motion.section
        className="charts-panel empty-panel"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2>Data charts</h2>
        <p>No tasks match the current filters. Charts will update when the filtered scope contains tasks.</p>
      </motion.section>
    );
  }

  return (
    <section className="charts-panel" aria-label="Project data charts">
      <ChartCard title="Status distribution" summary={summary(data.statusDistribution)}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data.statusDistribution} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>
              {data.statusDistribution.map((entry) => (
                <Cell key={entry.name} fill={STATUS_META[entry.name as keyof typeof STATUS_META].color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Member load" summary={data.memberLoad.map((item) => `${item.member}: ${item.tasks}`).join(", ")}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.memberLoad} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="rgba(148,163,184,.14)" vertical={false} />
            <XAxis dataKey="member" tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(125,211,252,.08)" }} />
            <Bar dataKey="tasks" radius={[6, 6, 0, 0]}>
              {data.memberLoad.map((entry) => (
                <Cell key={entry.member} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Progress trend" summary={data.progressTrend.map((item) => `${item.date}: ${item.averageProgress}%`).join(", ")}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data.progressTrend} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7dd3fc" stopOpacity={0.65} />
                <stop offset="95%" stopColor="#7dd3fc" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(148,163,184,.14)" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "rgba(125,211,252,.4)" }} />
            <Area
              isAnimationActive
              animationDuration={450}
              type="monotone"
              dataKey="averageProgress"
              stroke="#7dd3fc"
              fill="url(#progressGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Priority and risk" summary={`Priority: ${summary(data.priorityDistribution)}. Risk: ${summary(data.riskDistribution)}.`}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={mergePriorityRisk(data)} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="rgba(148,163,184,.14)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(196,181,253,.08)" }} />
            <Legend />
            <Bar dataKey="priority" fill="#60a5fa" radius={[6, 6, 0, 0]} />
            <Bar dataKey="risk" fill="#fb7185" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </section>
  );
}

function ChartCard({
  title,
  summary,
  children
}: {
  title: string;
  summary: string;
  children: ReactNode;
}) {
  return (
    <motion.article
      className="chart-card"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <div className="section-heading compact">
        <h2>{title}</h2>
      </div>
      {children}
      <p className="sr-summary">Chart summary: {summary || "No values."}</p>
    </motion.article>
  );
}

function summary(items: { name: string; value: number }[]) {
  return items.map((item) => `${item.name}: ${item.value}`).join(", ");
}

function mergePriorityRisk(data: ChartData) {
  const priorityNames = Object.keys(PRIORITY_META);
  const riskNames = Object.keys(RISK_META);
  const maxLength = Math.max(priorityNames.length, riskNames.length);
  return Array.from({ length: maxLength }, (_, index) => ({
    name: priorityNames[index] || riskNames[index],
    priority: data.priorityDistribution[index]?.value ?? 0,
    risk: data.riskDistribution[index]?.value ?? 0
  }));
}

const tooltipStyle = {
  background: "rgba(9, 14, 25, .94)",
  border: "1px solid rgba(148, 163, 184, .22)",
  borderRadius: 8,
  color: "#e5edf7"
};
