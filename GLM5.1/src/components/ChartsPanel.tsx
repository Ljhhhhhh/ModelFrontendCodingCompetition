import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import type { ChartData } from '../selectors';
import t from '../i18n';

type ChartsPanelProps = {
  data: ChartData;
};

const STATUS_COLORS: Record<string, string> = {
  Backlog: '#94a3b8',
  Todo: '#64748b',
  'In Progress': '#d97706',
  Review: '#7c3aed',
  Done: '#059669',
};

const PRIORITY_COLORS: Record<string, string> = {
  Low: '#94a3b8',
  Medium: '#0284c7',
  High: '#d97706',
  Urgent: '#e11d48',
};

export default function ChartsPanel({ data }: ChartsPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text)]">{t.charts.statusTitle}</h3>
        {data.statusDistribution.every((d) => d.count === 0) ? (
          <p className="text-xs text-[var(--muted)] text-center py-8">No data</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.statusDistribution}>
              <XAxis dataKey="status" tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.statusDistribution.map((entry, idx) => (
                  <Cell key={idx} fill={STATUS_COLORS[entry.status] || '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text)]">{t.charts.priorityTitle}</h3>
        {data.priorityDistribution.every((d) => d.count === 0) ? (
          <p className="text-xs text-[var(--muted)] text-center py-8">No data</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data.priorityDistribution}
                dataKey="count"
                nameKey="priority"
                cx="50%"
                cy="50%"
                outerRadius={70}
                innerRadius={35}
                paddingAngle={2}
              >
                {data.priorityDistribution.map((entry, idx) => (
                  <Cell key={idx} fill={PRIORITY_COLORS[entry.priority] || '#64748b'} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '10px' }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text)]">{t.charts.memberTitle}</h3>
        {data.memberWorkload.every((d) => d.count === 0) ? (
          <p className="text-xs text-[var(--muted)] text-center py-8">No data</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.memberWorkload} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <YAxis dataKey="member" type="category" tick={{ fontSize: 10, fill: 'var(--muted)' }} width={70} />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" fill="var(--accent)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}