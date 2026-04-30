import { motion } from "framer-motion";
import { t } from "../i18n";
import type { AsyncStatus, ThemeMode } from "../types";

type Props = {
  theme: ThemeMode;
  loadStatus: AsyncStatus;
  saveStatus: AsyncStatus;
  onSave: () => void;
  onExport: () => void;
  onImportClick: () => void;
  onReset: () => void;
  onCreateTask: () => void;
  onToggleTheme: () => void;
};

function StatusBadge({
  loadStatus,
  saveStatus
}: {
  loadStatus: AsyncStatus;
  saveStatus: AsyncStatus;
}) {
  let label = t.header.statusIdle;
  let color = "var(--success)";
  if (loadStatus === "loading") {
    label = t.header.statusLoading;
    color = "var(--accent)";
  } else if (loadStatus === "error") {
    label = t.header.statusError;
    color = "var(--danger)";
  } else if (saveStatus === "loading") {
    label = t.header.saving;
    color = "var(--accent)";
  } else if (saveStatus === "success") {
    label = t.header.saved;
    color = "var(--success)";
  } else if (saveStatus === "error") {
    label = t.header.saveFailed;
    color = "var(--danger)";
  }
  return (
    <div
      className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-xs"
      role="status"
      aria-live="polite"
    >
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ background: color }}
        aria-hidden="true"
      />
      <span className="text-[var(--muted)]">{label}</span>
    </div>
  );
}

export function Header({
  theme,
  loadStatus,
  saveStatus,
  onSave,
  onExport,
  onImportClick,
  onReset,
  onCreateTask,
  onToggleTheme
}: Props) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4 md:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-sm font-bold text-white shadow"
            aria-hidden="true"
          >
            AI
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-[var(--text)]">
              {t.app.productName}
            </div>
            <div className="text-xs text-[var(--muted)]">{t.app.projectName}</div>
          </div>
          <div className="hidden md:block">
            <StatusBadge loadStatus={loadStatus} saveStatus={saveStatus} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="md:hidden">
            <StatusBadge loadStatus={loadStatus} saveStatus={saveStatus} />
          </div>
          <button
            type="button"
            onClick={onCreateTask}
            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white shadow hover:opacity-90"
          >
            + {t.header.newTask}
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saveStatus === "loading"}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90 disabled:opacity-50"
            aria-keyshortcuts="Control+S Meta+S"
          >
            {saveStatus === "loading" ? t.header.saving : t.header.save}
          </button>
          <button
            type="button"
            onClick={onExport}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90"
          >
            {t.header.export}
          </button>
          <button
            type="button"
            onClick={onImportClick}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90"
          >
            {t.header.import}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90"
          >
            {t.header.reset}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={t.header.toggleTheme}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90"
          >
            {theme === "dark" ? "☀ " + t.header.themeLight : "☾ " + t.header.themeDark}
          </button>
        </div>
      </div>
    </motion.header>
  );
}
