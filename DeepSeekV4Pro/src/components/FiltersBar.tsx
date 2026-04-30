import { useAppState } from "../appContext";
import { members as memberData, statuses, priorities, riskLevels } from "../data";
import type { TaskStatus, Priority, RiskLevel, SortKey } from "../types";
import { DICT } from "../i18n";

type FiltersBarProps = {
  allTags: string[];
  searchInputRef: React.Ref<HTMLInputElement>;
};

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "dueDateAsc", label: DICT.filters.dueDateAsc },
  { value: "priorityDesc", label: DICT.filters.priorityDesc },
  { value: "progressDesc", label: DICT.filters.progressDesc },
  { value: "riskDesc", label: DICT.filters.riskDesc },
  { value: "createdDesc", label: DICT.filters.createdDesc },
];

export default function FiltersBar({ allTags, searchInputRef }: FiltersBarProps) {
  const { state, dispatch } = useAppState();
  const { filters, sortKey } = state;

  const updateFilter = (key: string, value: string) => {
    dispatch({ type: "setFilters", payload: { [key]: value } });
  };

  const baseSelectClass =
    "px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent";

  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            placeholder={DICT.filters.searchPlaceholder}
            value={filters.query}
            onChange={(e) => updateFilter("query", e.target.value)}
            className="w-full pl-10 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs placeholder-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
            aria-label={DICT.filters.searchPlaceholder}
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => updateFilter("status", e.target.value)}
          className={baseSelectClass}
          aria-label={DICT.filters.status}
        >
          <option value="all">{DICT.filters.allStatuses}</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => updateFilter("priority", e.target.value)}
          className={baseSelectClass}
          aria-label={DICT.filters.priority}
        >
          <option value="all">{DICT.filters.allPriorities}</option>
          {priorities.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={filters.assigneeId}
          onChange={(e) => updateFilter("assigneeId", e.target.value)}
          className={baseSelectClass}
          aria-label={DICT.filters.member}
        >
          <option value="all">{DICT.filters.allMembers}</option>
          {memberData.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          value={filters.riskLevel}
          onChange={(e) => updateFilter("riskLevel", e.target.value)}
          className={baseSelectClass}
          aria-label={DICT.filters.risk}
        >
          <option value="all">{DICT.filters.allRiskLevels}</option>
          {riskLevels.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={filters.tag}
          onChange={(e) => updateFilter("tag", e.target.value)}
          className={baseSelectClass}
          aria-label={DICT.filters.tag}
        >
          <option value="all">{DICT.filters.allTags}</option>
          {allTags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={sortKey}
          onChange={(e) =>
            dispatch({ type: "setSortKey", payload: e.target.value as SortKey })
          }
          className={baseSelectClass}
          aria-label={DICT.filters.sortBy}
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <button
          onClick={() => dispatch({ type: "clearFilters" })}
          className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] text-xs font-medium hover:bg-[var(--surface-soft)] transition-colors"
        >
          {DICT.filters.clearFilters}
        </button>
      </div>
    </div>
  );
}
