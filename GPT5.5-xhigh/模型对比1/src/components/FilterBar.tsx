import { FilterX, Search } from "lucide-react";
import type { RefObject } from "react";
import { PRIORITIES, RISK_LEVELS, SORT_KEYS, TASK_STATUSES, type Filters, type Member, type SortOption } from "../types";
import { sortKeyLabels } from "../lib/taskEngine";

interface FilterBarProps {
  filters: Filters;
  sort: SortOption;
  members: Member[];
  tags: string[];
  totalCount: number;
  resultCount: number;
  searchInputRef: RefObject<HTMLInputElement>;
  onFiltersChange: (filters: Partial<Filters>) => void;
  onSortChange: (sort: SortOption) => void;
  onClear: () => void;
}

export function FilterBar({
  filters,
  sort,
  members,
  tags,
  totalCount,
  resultCount,
  searchInputRef,
  onFiltersChange,
  onSortChange,
  onClear
}: FilterBarProps) {
  return (
    <section className="filter-bar" aria-label="Search, filter, and sort tasks">
      <label className="search-field">
        <span>Search</span>
        <Search size={16} aria-hidden="true" />
        <input
          ref={searchInputRef}
          value={filters.keyword}
          onChange={(event) => onFiltersChange({ keyword: event.target.value })}
          placeholder="Search title or description"
          type="search"
        />
      </label>

      <SelectFilter
        label="Status"
        value={filters.statuses[0] || ""}
        options={TASK_STATUSES}
        onChange={(value) => onFiltersChange({ statuses: value ? [value as Filters["statuses"][number]] : [] })}
      />
      <SelectFilter
        label="Priority"
        value={filters.priorities[0] || ""}
        options={PRIORITIES}
        onChange={(value) => onFiltersChange({ priorities: value ? [value as Filters["priorities"][number]] : [] })}
      />
      <label className="select-field">
        <span>Owner</span>
        <select
          value={filters.assigneeIds[0] || ""}
          onChange={(event) =>
            onFiltersChange({ assigneeIds: event.target.value ? [event.target.value] : [] })
          }
        >
          <option value="">All owners</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </label>
      <label className="select-field">
        <span>Tag</span>
        <select
          value={filters.tags[0] || ""}
          onChange={(event) => onFiltersChange({ tags: event.target.value ? [event.target.value] : [] })}
        >
          <option value="">All tags</option>
          {tags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </label>
      <SelectFilter
        label="Risk"
        value={filters.risks[0] || ""}
        options={RISK_LEVELS}
        onChange={(value) => onFiltersChange({ risks: value ? [value as Filters["risks"][number]] : [] })}
      />

      <label className="select-field">
        <span>Sort</span>
        <select
          value={`${sort.key}:${sort.direction}`}
          onChange={(event) => {
            const [key, direction] = event.target.value.split(":") as [SortOption["key"], SortOption["direction"]];
            onSortChange({ key, direction });
          }}
        >
          {SORT_KEYS.map((key) => (
            <option key={`${key}-asc`} value={`${key}:asc`}>
              {sortKeyLabels[key]} asc
            </option>
          ))}
          {SORT_KEYS.map((key) => (
            <option key={`${key}-desc`} value={`${key}:desc`}>
              {sortKeyLabels[key]} desc
            </option>
          ))}
        </select>
      </label>

      <div className="filter-result">
        <strong>{resultCount}</strong>
        <span>/ {totalCount}</span>
      </div>
      <button className="icon-button ghost" type="button" onClick={onClear}>
        <FilterX size={16} />
        <span>Clear</span>
      </button>
    </section>
  );
}

function SelectFilter<T extends readonly string[]>({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: T;
  onChange: (value: string) => void;
}) {
  return (
    <label className="select-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
