import { Download, RotateCcw, Save, Sparkles } from "lucide-react";
import type { Project, DashboardStats } from "../types";
import type { SaveStatus } from "../store/appReducer";

interface HeaderProps {
  project: Project;
  stats: DashboardStats;
  saveStatus: SaveStatus;
  onSave: () => void;
  onExport: () => void;
  onReset: () => void;
}

export function Header({ project, stats, saveStatus, onSave, onExport, onReset }: HeaderProps) {
  const statusLabel = {
    idle: "Idle",
    saving: "Saving",
    saved: "Saved",
    error: "Save error"
  }[saveStatus];

  return (
    <header className="app-header">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true">
          <Sparkles size={20} />
        </div>
        <div>
          <p className="eyebrow">AI Project Command Center</p>
          <h1>{project.name}</h1>
          <p className="project-mission">{project.mission}</p>
        </div>
      </div>

      <div className="header-meta" aria-label="Project overview">
        <div>
          <span>Owner</span>
          <strong>{project.owner}</strong>
        </div>
        <div>
          <span>Health</span>
          <strong>{stats.healthScore}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong className={`save-state save-state-${saveStatus}`}>{statusLabel}</strong>
        </div>
      </div>

      <div className="header-actions">
        <button className="icon-button" type="button" onClick={onSave}>
          <Save size={16} />
          <span>Save</span>
        </button>
        <button className="icon-button secondary" type="button" onClick={onExport}>
          <Download size={16} />
          <span>Export</span>
        </button>
        <button className="icon-button danger" type="button" onClick={onReset}>
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
      </div>
    </header>
  );
}
