import React from "react";

interface EmptyStateProps {
  message: string;
  hint?: string;
}

export function EmptyState({ message, hint }: EmptyStateProps) {
  return (
    <div className="text-center py-8">
      <div className="text-4xl mb-3 opacity-30">📋</div>
      <p className="text-sm font-medium" style={{ color: "var(--muted)" }}>
        {message}
      </p>
      {hint && (
        <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
          {hint}
        </p>
      )}
    </div>
  );
}
