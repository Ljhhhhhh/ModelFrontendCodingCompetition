import { useAppContext } from "../App";
import { i18n } from "../i18n";
import { TASK_STATUSES, PRIORITIES, RISK_LEVELS, SortKey } from "../types";
import { getAllTags } from "../selectors";

export default function FiltersBar() {
  const { state, dispatch } = useAppContext();
  const { filters, sortKey, members } = state;
  const allTags = getAllTags(state.tasks);

  const handleFilterChange = (key: string, value: string) => {
    dispatch({ type: "setFilters", payload: { [key]: value } });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch({ type: "setSortKey", payload: e.target.value as SortKey });
  };

  const clearFilters = () => {
    dispatch({ type: "clearFilters" });
  };

  const hasActiveFilters =
    filters.query ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.assigneeId !== "all" ||
    filters.riskLevel !== "all" ||
    filters.tag !== "all";

  return (
    <div className="card p-4">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="col-span-2 md:col-span-4 lg:col-span-2">
          <input
            type="text"
            data-filter="query"
            placeholder={i18n.filters.search}
            value={filters.query}
            onChange={(e) => handleFilterChange("query", e.target.value)}
            className="input"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => handleFilterChange("status", e.target.value)}
          className="select"
          aria-label={i18n.filters.status}
        >
          <option value="all">{i18n.filters.status}: {i18n.filters.all}</option>
          {TASK_STATUSES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => handleFilterChange("priority", e.target.value)}
          className="select"
          aria-label={i18n.filters.priority}
        >
          <option value="all">{i18n.filters.priority}: {i18n.filters.all}</option>
          {PRIORITIES.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          value={filters.assigneeId}
          onChange={(e) => handleFilterChange("assigneeId", e.target.value)}
          className="select"
          aria-label={i18n.filters.assignee}
        >
          <option value="all">{i18n.filters.assignee}: {i18n.filters.all}</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <select
          value={filters.riskLevel}
          onChange={(e) => handleFilterChange("riskLevel", e.target.value)}
          className="select"
          aria-label={i18n.filters.risk}
        >
          <option value="all">{i18n.filters.risk}: {i18n.filters.all}</option>
          {RISK_LEVELS.map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        <select
          value={filters.tag}
          onChange={(e) => handleFilterChange("tag", e.target.value)}
          className="select"
          aria-label={i18n.filters.tag}
        >
          <option value="all">{i18n.filters.tag}: {i18n.filters.all}</option>
          {allTags.map(tag => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>

        <select
          value={sortKey}
          onChange={handleSortChange}
          className="select"
          aria-label={i18n.filters.sort}
        >
          {[
            { key: "dueDateAsc", label: "Due Date (Earliest)" },
            { key: "priorityDesc", label: "Priority (High to Low)" },
            { key: "progressDesc", label: "Progress (High to Low)" },
            { key: "riskDesc", label: "Risk (High to Low)" },
            { key: "createdDesc", label: "Created (Newest)" }
          ].map(opt => (
            <option key={opt.key} value={opt.key}>{opt.label}</option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="btn btn-secondary text-sm"
          >
            {i18n.filters.clearFilters}
          </button>
        )}
      </div>
    </div>
  );
}