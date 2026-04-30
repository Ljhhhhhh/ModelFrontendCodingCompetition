import { members, priorities, riskLevels, statuses } from "../data";
import { copy } from "../i18n";
import type { Filters, SortKey } from "../types";
import { useCommandCenter } from "../appContext";
import type { ReactNode } from "react";

const inputClass =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--surface-strong)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="min-w-0 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export function FiltersBar() {
  const { state, dispatch, allTags, searchInputRef } = useCommandCenter();
  const filters = state.filters;

  const setFilter = (payload: Partial<Filters>) => dispatch({ type: "setFilters", payload });
  const sortOptions: SortKey[] = ["dueDateAsc", "priorityDesc", "progressDesc", "riskDesc", "createdDesc"];

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label="Task filters">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <Field label={copy.filters.search}>
          <input
            ref={searchInputRef}
            type="search"
            value={filters.query}
            placeholder="prompt, analytics, launch"
            onChange={(event) => setFilter({ query: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label={copy.filters.status}>
          <select value={filters.status} onChange={(event) => setFilter({ status: event.target.value as Filters["status"] })} className={inputClass}>
            <option value="all">{copy.filters.all}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
        <Field label={copy.filters.priority}>
          <select
            value={filters.priority}
            onChange={(event) => setFilter({ priority: event.target.value as Filters["priority"] })}
            className={inputClass}
          >
            <option value="all">{copy.filters.all}</option>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </Field>
        <Field label={copy.filters.assignee}>
          <select
            value={filters.assigneeId}
            onChange={(event) => setFilter({ assigneeId: event.target.value as Filters["assigneeId"] })}
            className={inputClass}
          >
            <option value="all">{copy.filters.all}</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={copy.filters.risk}>
          <select
            value={filters.riskLevel}
            onChange={(event) => setFilter({ riskLevel: event.target.value as Filters["riskLevel"] })}
            className={inputClass}
          >
            <option value="all">{copy.filters.all}</option>
            {riskLevels.map((risk) => (
              <option key={risk} value={risk}>
                {risk}
              </option>
            ))}
          </select>
        </Field>
        <Field label={copy.filters.tag}>
          <select value={filters.tag} onChange={(event) => setFilter({ tag: event.target.value as Filters["tag"] })} className={inputClass}>
            <option value="all">{copy.filters.all}</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </Field>
        <Field label={copy.filters.sort}>
          <div className="flex gap-2">
            <select
              value={state.sortKey}
              onChange={(event) => dispatch({ type: "setSortKey", payload: event.target.value as SortKey })}
              className={inputClass}
            >
              {sortOptions.map((option) => (
                <option key={option} value={option}>
                  {copy.sort[option]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => dispatch({ type: "clearFilters" })}
              className="shrink-0 rounded-lg border border-[var(--border)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)]"
            >
              {copy.filters.clear}
            </button>
          </div>
        </Field>
      </div>
    </section>
  );
}
