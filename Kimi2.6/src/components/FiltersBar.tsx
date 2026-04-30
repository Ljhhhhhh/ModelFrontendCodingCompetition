import React from "react";
import { useAppContext } from "../App";
import { i18n } from "../i18n";
import { statuses, priorities, riskLevels, members } from "../data";

export default function FiltersBar() {
  const { state, dispatch } = useAppContext();
  const f = state.filters;

  const allTags = React.useMemo(() => {
    const set = new Set<string>();
    for (const t of state.tasks) {
      for (const tag of t.tags) set.add(tag);
    }
    return Array.from(set).sort();
  }, [state.tasks]);

  const hasFilters =
    f.query ||
    f.status !== "all" ||
    f.priority !== "all" ||
    f.assigneeId !== "all" ||
    f.riskLevel !== "all" ||
    f.tag !== "all";

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={React.useRef<HTMLInputElement>(null)}
          type="text"
          placeholder={i18n.filters.searchPlaceholder}
          value={f.query}
          onChange={(e) => dispatch({ type: "setFilters", payload: { query: e.target.value } })}
          className="flex-1 min-w-[12rem]"
        />

        <select
          value={f.status}
          onChange={(e) => dispatch({ type: "setFilters", payload: { status: e.target.value as any } })}
        >
          <option value="all">{i18n.filters.status}: {i18n.filters.all}</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={f.priority}
          onChange={(e) => dispatch({ type: "setFilters", payload: { priority: e.target.value as any } })}
        >
          <option value="all">{i18n.filters.priority}: {i18n.filters.all}</option>
          {priorities.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          value={f.assigneeId}
          onChange={(e) => dispatch({ type: "setFilters", payload: { assigneeId: e.target.value } })}
        >
          <option value="all">{i18n.filters.assignee}: {i18n.filters.all}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <select
          value={f.riskLevel}
          onChange={(e) => dispatch({ type: "setFilters", payload: { riskLevel: e.target.value as any } })}
        >
          <option value="all">{i18n.filters.riskLevel}: {i18n.filters.all}</option>
          {riskLevels.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        <select
          value={f.tag}
          onChange={(e) => dispatch({ type: "setFilters", payload: { tag: e.target.value } })}
        >
          <option value="all">{i18n.filters.tag}: {i18n.filters.all}</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>

        <select
          value={state.sortKey}
          onChange={(e) => dispatch({ type: "setSortKey", payload: e.target.value as any })}
        >
          <option value="dueDateAsc">{i18n.sortOptions.dueDateAsc}</option>
          <option value="priorityDesc">{i18n.sortOptions.priorityDesc}</option>
          <option value="progressDesc">{i18n.sortOptions.progressDesc}</option>
          <option value="riskDesc">{i18n.sortOptions.riskDesc}</option>
          <option value="createdDesc">{i18n.sortOptions.createdDesc}</option>
        </select>

        {hasFilters && (
          <button
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--danger)] border border-[var(--danger)] hover:bg-[var(--danger)] hover:text-white transition-colors"
            onClick={() => dispatch({ type: "clearFilters" })}
          >
            {i18n.buttons.clearFilters}
          </button>
        )}
      </div>
    </div>
  );
}
