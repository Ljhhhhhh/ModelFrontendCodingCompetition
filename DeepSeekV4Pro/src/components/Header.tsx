import { useRef, useCallback } from "react";
import { useAppState, useWorkspaceSave, useTheme } from "../appContext";
import { DICT } from "../i18n";

type HeaderProps = {
  onSave: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onReset: () => void;
  searchInputRef: React.RefObject<HTMLInputElement>;
};

export default function Header({
  onSave,
  onExport,
  onImport,
  onReset,
}: HeaderProps) {
  const { state } = useAppState();
  const { saveStatus } = useWorkspaceSave();
  const { theme, toggleTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface)] border-b border-[var(--border)] backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent)] to-blue-500 flex items-center justify-center text-white font-bold text-sm">
            AI
          </div>
          <div>
            <h1 className="text-sm font-semibold text-[var(--text)] leading-tight">
              {DICT.header.title}
            </h1>
            <p className="text-xs text-[var(--muted)]">{DICT.header.projectName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[var(--muted)] mr-1">
            {saveStatus === "loading"
              ? DICT.header.saving
              : saveStatus === "success"
              ? DICT.header.saved
              : ""}
          </span>

          <button
            onClick={onSave}
            disabled={saveStatus === "loading"}
            className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            aria-label={DICT.header.save}
          >
            {saveStatus === "loading" ? DICT.header.saving : DICT.header.save}
          </button>

          <button
            onClick={onExport}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text)] text-xs font-medium hover:bg-[var(--surface-soft)] transition-colors"
            aria-label={DICT.header.exportBtn}
          >
            {DICT.header.exportBtn}
          </button>

          <button
            onClick={handleImportClick}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text)] text-xs font-medium hover:bg-[var(--surface-soft)] transition-colors"
            aria-label={DICT.header.importBtn}
          >
            {DICT.header.importBtn}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              onImport(e);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
          />

          <button
            onClick={onReset}
            className="px-3 py-1.5 rounded-lg border border-[var(--danger)] text-[var(--danger)] text-xs font-medium hover:bg-[var(--danger)] hover:text-white transition-colors"
            aria-label={DICT.header.reset}
          >
            {DICT.header.reset}
          </button>

          <button
            onClick={toggleTheme}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text)] text-xs font-medium hover:bg-[var(--surface-soft)] transition-colors"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </div>
      </div>
    </header>
  );
}
