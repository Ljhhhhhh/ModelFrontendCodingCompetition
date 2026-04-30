import { useAppContext } from "../App";
import { i18n } from "../i18n";
import { motion } from "framer-motion";

export default function Header() {
  const { state, dispatch, handleSave, handleExport, handleImport } = useAppContext();

  const handleThemeToggle = () => {
    dispatch({ type: "setTheme", payload: state.theme === "light" ? "dark" : "light" });
  };

  const handleImportClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        await handleImport(file);
      }
    };
    input.click();
  };

  const showResetConfirm = () => {
    dispatch({
      type: "showConfirmDialog",
      payload: {
        type: "reset",
        title: i18n.confirm.resetTitle,
        message: i18n.confirm.resetMessage
      }
    });
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4 md:p-6"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[var(--text)]">
            {i18n.header.title}
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">{i18n.header.project}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSave}
            disabled={state.saveStatus === "loading"}
            className="btn btn-primary flex items-center gap-2"
            aria-label={i18n.header.save}
          >
            {state.saveStatus === "loading" ? (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            ) : null}
            {i18n.header.save}
          </button>

          <button
            onClick={handleExport}
            className="btn btn-secondary"
            aria-label={i18n.header.export}
          >
            {i18n.header.export}
          </button>

          <button
            onClick={handleImportClick}
            className="btn btn-secondary"
            aria-label={i18n.header.import}
          >
            {i18n.header.import}
          </button>

          <button
            onClick={showResetConfirm}
            className="btn btn-secondary text-[var(--danger)]"
            aria-label={i18n.header.reset}
          >
            {i18n.header.reset}
          </button>

          <button
            onClick={handleThemeToggle}
            className="btn btn-secondary p-2"
            aria-label={i18n.header.themeToggle}
          >
            {state.theme === "light" ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {(state.saveStatus === "success" || state.saveStatus === "error") && (
        <p className={`text-sm mt-2 ${state.saveStatus === "success" ? "text-[var(--success)]" : "text-[var(--danger)]"}`}>
          {state.saveStatus === "success" ? "Saved successfully" : "Save failed"}
        </p>
      )}
    </motion.header>
  );
}