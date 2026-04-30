import React, { useContext } from 'react';
import { AppContext } from '../App';
import { i18n } from '../i18n';
import { Search, X } from 'lucide-react';
import { statuses, priorities, riskLevels } from '../data';
import { SortKey } from '../types';

export default function FiltersBar() {
  const { state, dispatch } = useContext(AppContext);
  const { filters, sortKey } = state;

  const handleChange = (field: keyof typeof filters, value: string) => {
    dispatch({ type: 'setFilters', payload: { [field]: value } });
  };

  const handleClear = () => {
    dispatch({ type: 'clearFilters' });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={16} />
        <input
          id="search-input"
          type="text"
          placeholder={i18n.filters.searchPlaceholder}
          value={filters.query}
          onChange={(e) => handleChange('query', e.target.value)}
          className="form-input pl-9"
        />
        {filters.query && (
          <button onClick={() => handleChange('query', '')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--text)]">
            <X size={14} />
          </button>
        )}
      </div>

      <select value={filters.status} onChange={(e) => handleChange('status', e.target.value)} className="form-input w-auto min-w-[140px]">
        <option value="all">{i18n.filters.status}</option>
        {statuses.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <select value={filters.priority} onChange={(e) => handleChange('priority', e.target.value)} className="form-input w-auto min-w-[140px]">
        <option value="all">{i18n.filters.priority}</option>
        {priorities.map(p => <option key={p} value={p}>{p}</option>)}
      </select>

      <select value={filters.assigneeId} onChange={(e) => handleChange('assigneeId', e.target.value)} className="form-input w-auto min-w-[140px]">
        <option value="all">{i18n.filters.member}</option>
        {state.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>

      <select value={filters.riskLevel} onChange={(e) => handleChange('riskLevel', e.target.value)} className="form-input w-auto min-w-[140px]">
        <option value="all">{i18n.filters.risk}</option>
        {riskLevels.map(r => <option key={r} value={r}>{r}</option>)}
      </select>

      <div className="h-6 w-px bg-[var(--border)] hidden lg:block" />

      <select value={sortKey} onChange={(e) => dispatch({ type: 'setSortKey', payload: e.target.value as SortKey })} className="form-input w-auto min-w-[160px] border-dashed">
        {Object.entries(i18n.filters.sortOptions).map(([key, label]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>

      <button onClick={handleClear} className="btn btn-secondary px-3" aria-label={i18n.filters.clear}>
        <X size={16} />
      </button>
    </div>
  );
}
