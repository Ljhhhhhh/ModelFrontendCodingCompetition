import { useMemo } from "react";
import { priorities, riskLevels, statuses } from "../data";
import { t } from "../i18n";
import type {
  Filters,
  Member,
  Priority,
  RiskLevel,
  SortKey,
  Task,
  TaskStatus
} from "../types";

type Props = {
  filters: Filters;
  sortKey: SortKey;
  members: Member[];
  tasks: Task[];
  searchInputRef?: React.RefObject<HTMLInputElement>;
  onChange: (patch: Partial<Filters>) => void;
  onClear: () => void;
  onSortChange: (key: SortKey) => void;
};

const SORT_OPTIONS: { value: SortKey; labelKey: keyof typeof t.filters }[] = [
  { value: "dueDateAsc", labelKey: "sortDueDateAsc" },
  { value: "priorityDesc", labelKey: "sortPriorityDesc" },
  { value: "progressDesc", labelKey: "sortProgressDesc" },
  { value: "riskDesc", labelKey: "sortRiskDesc" },
  { value: "createdDesc", labelKey: "sortCreatedDesc" }
];

export function FiltersBar({
  filters,
  sortKey,
  members,
  tasks,
  searchInputRef,
  onChange,
  onClear,
  onSortChange
}: Props) {
  const tagOptions = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((task) => task.tags.forEach((tag) => set.add(tag)));
    return Array.from(set).sort();
  }, [tasks]);

  const inputClass =
    "rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--muted)]";

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow)]">
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="filter-search">
          {t.filters.search}
        </label>
        <input
          ref={searchInputRef}
          id="filter-search"
          type="search"
          placeholder={t.filters.search}
          value={filters.query}
          onChange={(e) => onChange({ query: e.target.value })}
          className={`${inputClass} min-w-[180px] flex-1 sm:max-w-[260px]`}
          aria-label={t.filters.search}
        />

        <FilterSelect
          label={t.filters.status}
          value={filters.status}
          onChange={(v) => onChange({ status: v as TaskStatus | "all" })}
          options={[
            { value: "all", label: t.filters.all },
            ...statuses.map((s) => ({ value: s, label: s }))
          ]}
        />

        <FilterSelect
          label={t.filters.priority}
          value={filters.priority}
          onChange={(v) => onChange({ priority: v as Priority | "all" })}
          options={[
            { value: "all", label: t.filters.all },
            ...priorities.map((p) => ({ value: p, label: p }))
          ]}
        />

        <FilterSelect
          label={t.filters.assignee}
          value={filters.assigneeId}
          onChange={(v) => onChange({ assigneeId: v })}
          options={[
            { value: "all", label: t.filters.all },
            ...members.map((m) => ({ value: m.id, label: m.name }))
          ]}
        />

        <FilterSelect
          label={t.filters.risk}
          value={filters.riskLevel}
          onChange={(v) => onChange({ riskLevel: v as RiskLevel | "all" })}
          options={[
            { value: "all", label: t.filters.all },
            ...riskLevels.map((r) => ({ value: r, label: r }))
          ]}
        />

        {tagOptions.length > 0 && (
          <FilterSelect
            label={t.filters.tag}
            value={filters.tag}
            onChange={(v) => onChange({ tag: v })}
            options={[
              { value: "all", label: t.filters.all },
              ...tagOptions.map((tag) => ({ value: tag, label: `#${tag}` }))
            ]}
          />
        )}

        <FilterSelect
          label={t.filters.sort}
          value={sortKey}
          onChange={(v) => onSortChange(v as SortKey)}
          options={SORT_OPTIONS.map((opt) => ({
            value: opt.value,
            label: t.filters[opt.labelKey] as string
          }))}
        />

        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]"
        >
          {t.filters.clear}
        </button>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
      <span className="hidden sm:inline">{label}:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-2 py-1.5 text-xs text-[var(--text)]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
