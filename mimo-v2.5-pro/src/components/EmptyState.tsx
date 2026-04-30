import React from "react";
import { t } from "../i18n";

type Props = {
  variant: "noTasks" | "noResults";
};

export default function EmptyState({ variant }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 mb-4 rounded-full bg-[var(--surface-soft)] flex items-center justify-center">
        <svg
          className="w-8 h-8 text-[var(--muted)]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-[var(--text)] mb-1">
        {variant === "noTasks" ? t.empty.noTasks : t.empty.noResults}
      </h3>
      <p className="text-sm text-[var(--muted)] max-w-xs">
        {variant === "noTasks" ? t.empty.noTasksDesc : t.empty.noResultsDesc}
      </p>
    </div>
  );
}
