import { DICT } from "../i18n";

type EmptyStateProps = {
  message?: string;
  description?: string;
};

export default function EmptyState({
  message = DICT.empty.noTasks,
  description = DICT.empty.noTasksDesc,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-[var(--surface-soft)] flex items-center justify-center mb-4">
        <svg
          className="w-10 h-10 text-[var(--muted)]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
      </div>
      <p className="text-[var(--text)] font-medium mb-1">{message}</p>
      <p className="text-[var(--muted)] text-sm">{description}</p>
    </div>
  );
}
