import { useState } from "react";
import { Download, Import, RotateCcw, Save } from "lucide-react";
import type { SaveStatus } from "../store/appReducer";

interface SettingsPanelProps {
  saveStatus: SaveStatus;
  storageError?: string;
  onSave: () => void;
  onExport: () => void;
  onReset: () => void;
  onImport: (raw: string) => void;
}

export function SettingsPanel({
  saveStatus,
  storageError,
  onSave,
  onExport,
  onReset,
  onImport
}: SettingsPanelProps) {
  const [draft, setDraft] = useState("");

  return (
    <section className="settings-panel" aria-label="Settings and import export">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Settings</p>
          <h2>Import, export, and storage</h2>
        </div>
        <span className={`save-state save-state-${saveStatus}`}>{saveStatus}</span>
      </div>

      <div className="settings-grid">
        <div className="settings-actions">
          <button className="icon-button" type="button" onClick={onSave}>
            <Save size={16} />
            <span>Save data</span>
          </button>
          <button className="icon-button secondary" type="button" onClick={onExport}>
            <Download size={16} />
            <span>Export JSON</span>
          </button>
          <button className="icon-button danger" type="button" onClick={onReset}>
            <RotateCcw size={16} />
            <span>Reset data</span>
          </button>
        </div>

        <label className="import-box">
          <span>Import JSON</span>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={5}
            placeholder='{"version":1,"project":...}'
          />
        </label>
        <button
          className="icon-button"
          type="button"
          onClick={() => onImport(draft)}
          disabled={!draft.trim()}
        >
          <Import size={16} />
          <span>Validate import</span>
        </button>
      </div>
      {storageError ? <p className="form-error">{storageError}</p> : null}
    </section>
  );
}
