import React from "react";
import type { Filters, SortKey, Member, TaskStatus, Priority, RiskLevel } from "../types";
import { statuses, priorities, riskLevels } from "../data";
import { t } from "../i18n";

type Props = {
  filters: Filters;
  sortKey: SortKey;
  members: Member[];
  allTags: string[];
  onFilterChange: (partial: Partial<Filters>) => void;
  onSortChange: (key: SortKey) => void;
  onClear: () => void;
};

export default function FiltersBar({
  filters,
  sortKey,
  members,
  allTags,
  onFilterChange,
  onSortChange,
  onClear,
}: Props) {
  const hasFilters =
    filters.query !== "" ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.assigneeId !== "all" ||
    filters.riskLevel !== "all" ||
    filters.tag !== "all";

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder={t.filters.search}
            value={filters.query}
            onChange={(e) => onFilterChange({ query: e.target.value })}
            className="w-full text-sm"
            aria-label={t.accessibility.searchInput}
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => onFilterChange({ status: e.target.value as TaskStatus | "all" })}
          className="text-sm"
          aria-label="Filter by status"
        >
          <option value="all">{t.filters.allStatuses}</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => onFilterChange({ priority: e.target.value as Priority | "all" })}
          className="text-sm"
          aria-label="Filter by priority"
        >
          <option value="all">{t.filters.allPriorities}</option>
          {priorities.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          value={filters.assigneeId}
          onChange={(e) => onFilterChange({ assigneeId: e.target.value })}
          className="text-sm"
          aria-label="Filter by assignee"
        >
          <option value="all">{t.filters.allMembers}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <select
          value={filters.riskLevel}
          onChange={(e) => onFilterChange({ riskLevel: e.target.value as RiskLevel | "all" })}
          className="text-sm"
          aria-label="Filter by risk"
        >
          <option value="all">{t.filters.allRisks}</option>
          {riskLevels.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        <select
          value={filters.tag}
          onChange={(e) => onFilterChange({ tag: e.target.value })}
          className="text-sm"
          aria-label="Filter by tag"
        >
          <option value="all">{t.filters.allTags}</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>

        <select
          value={sortKey}
          onChange={(e) => onSortChange(e.target.value as SortKey)}
          className="text-sm"
          aria-label="Sort by"
        >
          <option value="dueDateAsc">{t.filters.dueDateAsc}</option>
          <option value="priorityDesc">{t.filters.priorityDesc}</option>
          <option value="progressDesc">{t.filters.progressDesc}</option>
          <option value="riskDesc">{t.filters.riskDesc}</option>
          <option value="createdDesc">{t.filters.createdDesc}</option>
        </select>

        {hasFilters && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-soft)] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            {t.filters.clearFilters}
          </button>
        )}
      </div>
    </div>
  );
}
