import React, { useContext } from "react";
import { Filters, SortKey, TaskStatus, Priority, RiskLevel } from "../types";
import { i18n } from "../i18n";
import { AppContext } from "../App";
import { members } from "../data";

interface FiltersBarProps {
  searchInputRef: React.RefObject<HTMLInputElement>;
}

const statuses: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Review", "Done"];
const priorities: Priority[] = ["Low", "Medium", "High", "Urgent"];
const riskLevels: RiskLevel[] = ["Normal", "At Risk", "Blocked"];
const sortOptions: { key: SortKey; label: string }[] = [
  { key: "dueDateAsc", label: i18n.filters.sortOptions.dueDateAsc },
  { key: "priorityDesc", label: i18n.filters.sortOptions.priorityDesc },
  { key: "progressDesc", label: i18n.filters.sortOptions.progressDesc },
  { key: "riskDesc", label: i18n.filters.sortOptions.riskDesc },
  { key: "createdDesc", label: i18n.filters.sortOptions.createdDesc },
];

export function FiltersBar({ searchInputRef }: FiltersBarProps) {
  const { state, dispatch } = useContext(AppContext);
  const { filters, sortKey } = state;

  const allTags = Array.from(new Set(state.tasks.flatMap((t) => t.tags)));

  const selectClass = "px-2 py-1.5 rounded-lg text-sm border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

  return (
    <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <input
            ref={searchInputRef}
            type="text"
            placeholder={i18n.filters.searchPlaceholder}
            value={filters.query}
            onChange={(e) => dispatch({ type: "setFilters", payload: { query: e.target.value } })}
            className="w-full px-3 py-2 rounded-lg text-sm border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
            aria-label={i18n.filters.searchPlaceholder}
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => dispatch({ type: "setFilters", payload: { status: e.target.value as Filters["status"] } })}
          className={selectClass}
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          aria-label={i18n.filters.status}
        >
          <option value="all">{i18n.filters.all} {i18n.filters.status}</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => dispatch({ type: "setFilters", payload: { priority: e.target.value as Filters["priority"] } })}
          className={selectClass}
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          aria-label={i18n.filters.priority}
        >
          <option value="all">{i18n.filters.all} {i18n.filters.priority}</option>
          {priorities.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          value={filters.assigneeId}
          onChange={(e) => dispatch({ type: "setFilters", payload: { assigneeId: e.target.value as Filters["assigneeId"] } })}
          className={selectClass}
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          aria-label={i18n.filters.member}
        >
          <option value="all">{i18n.filters.all} {i18n.filters.member}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <select
          value={filters.riskLevel}
          onChange={(e) => dispatch({ type: "setFilters", payload: { riskLevel: e.target.value as Filters["riskLevel"] } })}
          className={selectClass}
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          aria-label={i18n.filters.risk}
        >
          <option value="all">{i18n.filters.all} {i18n.filters.risk}</option>
          {riskLevels.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        <select
          value={sortKey}
          onChange={(e) => dispatch({ type: "setSortKey", payload: e.target.value as SortKey })}
          className={selectClass}
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          aria-label={i18n.filters.sort}
        >
          {sortOptions.map((o) => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
        </select>

        <button
          onClick={() => dispatch({ type: "clearFilters" })}
          className="px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors"
          style={{ borderColor: "var(--border)", color: "var(--muted)" }}
        >
          {i18n.filters.clearFilters}
        </button>
      </div>
    </div>
  );
}
