import React from 'react';
import type { Filters, SortKey, Task, Action } from '../types';
import { getAllTags } from '../selectors';
import t from '../i18n';

type FiltersBarProps = {
  filters: Filters;
  sortKey: SortKey;
  tasks: Task[];
  dispatch: React.Dispatch<Action>;
};

export default function FiltersBar({ filters, sortKey, tasks, dispatch }: FiltersBarProps) {
  const allTags = getAllTags(tasks);

  const handleChange = (key: keyof Filters, value: string) => {
    dispatch({ type: 'setFilters', payload: { [key]: value } });
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-[var(--muted)] mb-1" htmlFor="search-input">
            {t.filters.search}
          </label>
          <input
            id="search-input"
            type="text"
            value={filters.query}
            onChange={(e) => handleChange('query', e.target.value)}
            placeholder={t.filters.search}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="min-w-[130px]">
          <label className="block text-xs text-[var(--muted)] mb-1" htmlFor="status-filter">
            {t.filters.status}
          </label>
          <select
            id="status-filter"
            value={filters.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">{t.filters.all}</option>
            <option value="Backlog">Backlog</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Review">Review</option>
            <option value="Done">Done</option>
          </select>
        </div>

        <div className="min-w-[130px]">
          <label className="block text-xs text-[var(--muted)] mb-1" htmlFor="priority-filter">
            {t.filters.priority}
          </label>
          <select
            id="priority-filter"
            value={filters.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">{t.filters.all}</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>

        <div className="min-w-[130px]">
          <label className="block text-xs text-[var(--muted)] mb-1" htmlFor="assignee-filter">
            {t.filters.assignee}
          </label>
          <select
            id="assignee-filter"
            value={filters.assigneeId}
            onChange={(e) => handleChange('assigneeId', e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">{t.filters.all}</option>
            <option value="m1">Ada Chen</option>
            <option value="m2">Lin Xu</option>
            <option value="m3">Maya Rao</option>
            <option value="m4">Noah Kim</option>
          </select>
        </div>

        <div className="min-w-[130px]">
          <label className="block text-xs text-[var(--muted)] mb-1" htmlFor="risk-filter">
            {t.filters.risk}
          </label>
          <select
            id="risk-filter"
            value={filters.riskLevel}
            onChange={(e) => handleChange('riskLevel', e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">{t.filters.all}</option>
            <option value="Normal">Normal</option>
            <option value="At Risk">At Risk</option>
            <option value="Blocked">Blocked</option>
          </select>
        </div>

        <div className="min-w-[130px]">
          <label className="block text-xs text-[var(--muted)] mb-1" htmlFor="tag-filter">
            {t.filters.tag}
          </label>
          <select
            id="tag-filter"
            value={filters.tag}
            onChange={(e) => handleChange('tag', e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">{t.filters.all}</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[130px]">
          <label className="block text-xs text-[var(--muted)] mb-1" htmlFor="sort-select">
            {t.filters.sort}
          </label>
          <select
            id="sort-select"
            value={sortKey}
            onChange={(e) => dispatch({ type: 'setSortKey', payload: e.target.value as SortKey })}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="dueDateAsc">{t.filters.sortOptions.dueDateAsc}</option>
            <option value="priorityDesc">{t.filters.sortOptions.priorityDesc}</option>
            <option value="progressDesc">{t.filters.sortOptions.progressDesc}</option>
            <option value="riskDesc">{t.filters.sortOptions.riskDesc}</option>
            <option value="createdDesc">{t.filters.sortOptions.createdDesc}</option>
          </select>
        </div>

        <button
          onClick={() => dispatch({ type: 'clearFilters' })}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--muted)] hover:text-[var(--text)] transition-colors"
        >
          {t.filters.clear}
        </button>
      </div>
    </div>
  );
}