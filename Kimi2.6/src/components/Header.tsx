import { useRef } from "react";
import { AsyncStatus } from "../types";
import { i18n } from "../i18n";
import { useAppContext } from "../App";

export default function Header({
  onSave,
  onExport,
  onImport,
  onReset,
  onNewTask,
  saveStatus,
  loadStatus,
}: {
  onSave: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  onNewTask: () => void;
  saveStatus: AsyncStatus;
  loadStatus: AsyncStatus;
}) {
  const { state, dispatch } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleThemeToggle = () => {
    const next = state.theme === "light" ? "dark" : "light";
    dispatch({ type: "setTheme", payload: next });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center text-white font-bold text-sm shrink-0">
            AI
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold truncate">{i18n.appName}</h1>
            <p className="text-xs text-[var(--muted)] truncate hidden sm:block">{i18n.projectName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 disabled:opacity-50"
            onClick={onNewTask}
            aria-label={i18n.buttons.newTask}
          >
            {i18n.buttons.newTask}
          </button>

          <button
            className="px-3 py-1.5 rounded-lg text-sm font-medium border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:opacity-50"
            onClick={onSave}
            disabled={saveStatus === "loading" || loadStatus === "loading"}
            aria-label={i18n.buttons.save}
          >
            {saveStatus === "loading" ? i18n.header.saving : i18n.buttons.save}
          </button>

          <button
            className="px-3 py-1.5 rounded-lg text-sm font-medium border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)]"
            onClick={onExport}
            aria-label={i18n.buttons.export}
          >
            {i18n.buttons.export}
          </button>

          <label className="px-3 py-1.5 rounded-lg text-sm font-medium border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)] cursor-pointer">
            {i18n.buttons.import}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImport(file);
                e.target.value = "";
              }}
            />
          </label>

          <button
            className="px-3 py-1.5 rounded-lg text-sm font-medium border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)]"
            onClick={onReset}
            aria-label={i18n.buttons.reset}
          >
            {i18n.buttons.reset}
          </button>

          <button
            className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text)] hover:bg-[var(--surface-soft)]"
            onClick={handleThemeToggle}
            aria-label={i18n.header.themeToggle}
            title={i18n.header.themeToggle}
          >
            {state.theme === "dark" ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
