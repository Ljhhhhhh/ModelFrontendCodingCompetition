import React, { useContext, useRef } from "react";
import { ThemeMode } from "../types";
import { i18n } from "../i18n";
import { AppContext } from "../App";

interface HeaderProps {
  onSave: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  searchInputRef: React.RefObject<HTMLInputElement>;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

export function Header({ onSave, onExport, onImport, onReset, searchInputRef, fileInputRef }: HeaderProps) {
  const { state, dispatch } = useContext(AppContext);

  const handleThemeToggle = () => {
    const newTheme: ThemeMode = state.theme === "light" ? "dark" : "light";
    dispatch({ type: "setTheme", payload: newTheme });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      e.target.value = "";
    }
  };

  const btnBase = "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";
  const btnPrimary = `${btnBase} text-white`;
  const btnSecondary = `${btnBase} border`;

  return (
    <header className="rounded-2xl border p-4 md:p-5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold" style={{ color: "var(--text)" }}>
            {i18n.header.title}
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
            {i18n.header.project}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleThemeToggle}
            className={btnSecondary}
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
            aria-label={i18n.header.themeToggle}
            title={i18n.header.themeToggle}
          >
            {state.theme === "light" ? "🌙" : "☀️"}
          </button>

          <button
            onClick={onSave}
            disabled={state.saveStatus === "loading"}
            className={btnPrimary}
            style={{ backgroundColor: "var(--accent)" }}
          >
            {state.saveStatus === "loading" ? i18n.header.saving : i18n.header.save}
          </button>

          <button
            onClick={onExport}
            className={btnSecondary}
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            {i18n.header.export}
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className={btnSecondary}
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            {i18n.header.import}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-hidden="true"
          />

          <button
            onClick={onReset}
            className={btnSecondary}
            style={{ borderColor: "var(--danger)", color: "var(--danger)" }}
          >
            {i18n.header.reset}
          </button>
        </div>
      </div>

      {(state.saveStatus === "loading" || state.saveStatus === "success" || state.saveStatus === "error") && (
        <div className="mt-2 text-xs" style={{ color: state.saveStatus === "error" ? "var(--danger)" : state.saveStatus === "success" ? "var(--success)" : "var(--muted)" }}>
          {state.saveStatus === "loading" && i18n.header.saving}
          {state.saveStatus === "success" && i18n.header.saved}
          {state.saveStatus === "error" && i18n.toast.saveError}
        </div>
      )}
    </header>
  );
}
