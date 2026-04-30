import {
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
import { t } from "../i18n";
import type { ChartData } from "../selectors";
import { EmptyState } from "./EmptyState";

type Props = {
  data: ChartData;
};

const PRIORITY_COLORS = ["#94a3b8", "#38bdf8", "#f59e0b", "#fb7185"];
const STATUS_COLOR = "var(--accent)";
const MEMBER_COLOR = "#34d399";

function ChartShell({
  title,
  isEmpty,
  children
}: {
  title: string;
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-[var(--text)]">{title}</div>
      </div>
      <div className="h-[180px]">
        {isEmpty ? (
          <EmptyState title={t.charts.empty} />
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export function ChartsPanel({ data }: Props) {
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

  return (
    <div className="flex h-full flex-col gap-3">
      <ChartShell title={t.charts.statusDistribution} isEmpty={statusEmpty}>
        <ResponsiveContainer>
          <BarChart data={data.byStatus} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              stroke="var(--muted)"
              fontSize={10}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              stroke="var(--muted)"
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                color: "var(--text)"
              }}
            />
            <Bar dataKey="value" fill={STATUS_COLOR} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartShell>

      <ChartShell title={t.charts.priorityDistribution} isEmpty={priorityEmpty}>
        <ResponsiveContainer>
          <PieChart>
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                color: "var(--text)"
              }}
            />
            <Pie
              data={data.byPriority.filter((d) => d.value > 0)}
              dataKey="value"
              nameKey="name"
              innerRadius={36}
              outerRadius={60}
              paddingAngle={2}
            >
              {data.byPriority.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={PRIORITY_COLORS[index % PRIORITY_COLORS.length]}
                />
              ))}
            </Pie>
            <Legend
              verticalAlign="bottom"
              height={24}
              wrapperStyle={{ color: "var(--muted)", fontSize: 11 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </ChartShell>

      <ChartShell title={t.charts.memberLoad} isEmpty={memberEmpty}>
        <ResponsiveContainer>
          <BarChart
            data={data.byMember}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              type="number"
              allowDecimals={false}
              stroke="var(--muted)"
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              stroke="var(--muted)"
              fontSize={10}
              width={80}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                color: "var(--text)"
              }}
            />
            <Bar dataKey="value" fill={MEMBER_COLOR} radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartShell>

      <span className="sr-only" aria-label={t.charts.summary}>
        {summary}
      </span>
    </div>
  );
}
