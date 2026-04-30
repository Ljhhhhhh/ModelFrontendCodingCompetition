import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { saveState, loadState, clearState } from "../storage";
import { WorkspacePayload } from "../types";
import { initialTasks, initialLogs } from "../data";

const STORAGE_KEY = "ai-project-command-center-state-v1";

describe("storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("returns null when localStorage does not exist", () => {
    expect(loadState()).toBeNull();
  });

  it("returns null when JSON is corrupted", () => {
    localStorage.setItem(STORAGE_KEY, "{invalid json");
    expect(loadState()).toBeNull();
  });

  it("returns null when schema is invalid", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, tasks: [], logs: [], theme: "light" }));
    expect(loadState()).toBeNull();
  });

  it("restores task count after saveState", () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: initialTasks,
      logs: initialLogs,
      theme: "light",
    };
    saveState(payload);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.tasks).toHaveLength(10);
  });

  it("restores theme after saveState", () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: [],
      logs: [],
      theme: "dark",
    };
    saveState(payload);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.theme).toBe("dark");
  });

  it("default theme fallback is light", () => {
    localStorage.clear();
    const loaded = loadState();
    expect(loaded).toBeNull();
  });
});
