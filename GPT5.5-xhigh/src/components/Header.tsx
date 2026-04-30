import { useRef } from "react";
import { copy } from "../i18n";
import { useCommandCenter } from "../appContext";

const buttonClass =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-55";

export function Header() {
  const { state, actions } = useCommandCenter();
  const inputRef = useRef<HTMLInputElement>(null);
  const isSaving = state.saveStatus === "loading";
  const isImporting = state.importStatus === "loading";
  const statusText = isSaving
    ? copy.header.saving
    : isImporting
      ? copy.header.loading
      : state.saveStatus === "success"
        ? copy.header.saved
        : state.loadStatus === "loading"
          ? copy.header.loading
          : "";

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{copy.header.projectName}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-normal text-[var(--text)] sm:text-3xl">{copy.header.appName}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-24 text-sm text-[var(--muted)]" role="status">
            {statusText}
          </span>
          <button type="button" onClick={actions.requestCreateTask} className={buttonClass}>
            {copy.header.newTask}
          </button>
          <button type="button" onClick={actions.saveWorkspace} disabled={isSaving} className={buttonClass}>
            {isSaving ? copy.header.saving : copy.header.save}
          </button>
          <button type="button" onClick={actions.exportJson} className={buttonClass}>
            {copy.header.exportJson}
          </button>
          <button type="button" onClick={() => inputRef.current?.click()} disabled={isImporting} className={buttonClass}>
            {copy.header.importJson}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) {
                void actions.importFile(file);
              }
            }}
          />
          <button type="button" onClick={actions.requestReset} className={buttonClass}>
            {copy.header.reset}
          </button>
          <button
            type="button"
            onClick={actions.toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            {state.theme === "light" ? copy.header.themeDark : copy.header.themeLight}
          </button>
        </div>
      </div>
    </header>
  );
}
