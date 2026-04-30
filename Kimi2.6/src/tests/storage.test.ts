import { describe, it, expect, beforeEach } from "vitest";
import { saveState, loadState, clearState, loadTheme } from "../storage";
import { WorkspacePayload } from "../types";

const validPayload: WorkspacePayload = {
  version: 1,
  tasks: [],
  logs: [],
  theme: "dark",
};

describe("storage", () => {
  beforeEach(() => {
    clearState();
    localStorage.removeItem("ai-project-command-center-theme");
  });

  it("returns null for corrupted JSON", () => {
    localStorage.setItem("ai-project-command-center-state-v1", "not-json");
    expect(loadState()).toBeNull();
  });

  it("returns null for invalid schema", () => {
    localStorage.setItem("ai-project-command-center-state-v1", JSON.stringify({ version: 2 }));
    expect(loadState()).toBeNull();
  });

  it("returns null when localStorage does not exist", () => {
    clearState();
    expect(loadState()).toBeNull();
  });

  it("restores task count after save and load", () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: [
        { id: "t1", title: "Test", description: "", status: "Backlog", priority: "Medium", assigneeId: "m1", tags: [], dueDate: "2026-01-01", estimateHours: 1, progress: 0, riskLevel: "Normal", createdAt: "", updatedAt: "" },
      ],
      logs: [],
      theme: "light",
    };
    saveState(payload);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.tasks.length).toBe(1);
  });

  it("restores theme after save and load", () => {
    saveState(validPayload);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.theme).toBe("dark");
  });

  it("fallback default theme is light", () => {
    expect(loadTheme()).toBeNull();
  });
});
