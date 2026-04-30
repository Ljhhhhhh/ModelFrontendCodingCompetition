import React, { useContext } from 'react';
import { AppContext } from '../App';
import { Moon, Sun, Save, Download, Upload, RotateCcw } from 'lucide-react';
import { i18n } from '../i18n';
import { importWorkspaceFromJson } from '../mockApi';
import { WorkspacePayload } from '../types';

export default function Header({ onSave }: { onSave: () => void }) {
  const { state, dispatch } = useContext(AppContext);

  const toggleTheme = () => {
    dispatch({ type: 'setTheme', payload: state.theme === 'light' ? 'dark' : 'light' });
  };

  const handleExport = () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workspace-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    dispatch({ type: 'showToast', payload: { type: 'success', message: i18n.toast.exportSuccess } });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      dispatch({ type: 'showToast', payload: { type: 'error', message: 'File size exceeds 1MB limit' } });
      return;
    }

    try {
      const text = await file.text();
      const json = JSON.parse(text);
      dispatch({ type: 'showConfirmDialog', payload: {
        type: 'import',
        title: i18n.confirmDialog.importTitle,
        message: i18n.confirmDialog.importMessage,
        targetId: JSON.stringify(json) // pass raw string
      }});
    } catch (err) {
      dispatch({ type: 'showToast', payload: { type: 'error', message: i18n.toast.importError } });
    }
    
    // reset input
    e.target.value = '';
  };

  const handleReset = () => {
    dispatch({ type: 'showConfirmDialog', payload: {
      type: 'reset',
      title: i18n.confirmDialog.resetTitle,
      message: i18n.confirmDialog.resetMessage
    }});
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)] px-6 py-4 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text)]">{i18n.header.title}</h1>
          <p className="text-sm font-medium text-[var(--muted)]">{i18n.header.subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)] transition-colors"
            aria-label="Toggle Theme"
          >
            {state.theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          <div className="h-6 w-px bg-[var(--border)] mx-2" />

          <button onClick={handleReset} className="btn btn-secondary flex items-center gap-2">
            <RotateCcw size={16} />
            <span className="hidden sm:inline">{i18n.header.reset}</span>
          </button>

          <label className="btn btn-secondary flex cursor-pointer items-center gap-2">
            <Upload size={16} />
            <span className="hidden sm:inline">{i18n.header.import}</span>
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>

          <button onClick={handleExport} className="btn btn-secondary flex items-center gap-2">
            <Download size={16} />
            <span className="hidden sm:inline">{i18n.header.export}</span>
          </button>

          <button 
            onClick={onSave} 
            disabled={state.saveStatus === 'loading'}
            className="btn btn-primary flex items-center gap-2 ml-2"
          >
            {state.saveStatus === 'loading' ? (
              <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-t-2 border-white" />
            ) : (
              <Save size={16} />
            )}
            {i18n.header.save}
          </button>
        </div>
      </div>
    </header>
  );
}
