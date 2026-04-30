import React, { useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { getFilteredTasks, getChartData } from '../selectors';
import { i18n } from '../i18n';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef'];
const PRIORITY_COLORS = { Urgent: '#e11d48', High: '#f97316', Medium: '#3b82f6', Low: '#64748b' };

export default function ChartsPanel() {
  const { state } = useContext(AppContext);
  const filteredTasks = useMemo(() => getFilteredTasks(state.tasks, state.filters), [state.tasks, state.filters]);
  const chartData = useMemo(() => getChartData(filteredTasks, state.members), [filteredTasks, state.members]);

  const textColor = state.theme === 'dark' ? '#e5eefc' : '#172033';
  const gridColor = state.theme === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.05)';

  if (filteredTasks.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-[var(--muted)]">{i18n.emptyState.noTasks}</p>
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-3">
      {/* Status Distribution */}
      <div className="flex flex-col h-full">
        <h3 className="mb-2 text-xs font-semibold text-[var(--muted)] text-center">{i18n.charts.status}</h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.statusData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="name" tick={{ fill: textColor, fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: textColor, fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="flex flex-col h-full">
        <h3 className="mb-2 text-xs font-semibold text-[var(--muted)] text-center">{i18n.charts.priority}</h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData.priorityData}
                innerRadius={40}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {chartData.priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name as keyof typeof PRIORITY_COLORS] || COLORS[0]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Member Workload */}
      <div className="flex flex-col h-full">
        <h3 className="mb-2 text-xs font-semibold text-[var(--muted)] text-center">{i18n.charts.workload}</h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.workloadData} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" tick={{ fill: textColor, fontSize: 10 }} tickLine={false} axisLine={false} width={60} />
              <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              <Bar dataKey="tasks" fill="var(--accent)" radius={[0, 4, 4, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
