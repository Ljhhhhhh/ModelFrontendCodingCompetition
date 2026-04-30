import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { saveState, loadState, clearState } from "../storage";
import { WorkspacePayload } from "../types";

describe("storage", () => {
  const testPayload: WorkspacePayload = {
    version: 1,
    tasks: [{ id: "t1", title: "Test", description: "", status: "Todo", priority: "Medium", assigneeId: "m1", tags: [], dueDate: "2026-01-20", estimateHours: 10, progress: 0, riskLevel: "Normal", createdAt: "", updatedAt: "" }],
    logs: [],
    theme: "dark"
  };

  beforeEach(() => {
    clearState();
  });

  afterEach(() => {
    clearState();
  });

  it("should return null when localStorage is empty", () => {
    const result = loadState();
    expect(result).toBeNull();
  });

  it("should return null when JSON is corrupted", () => {
    localStorage.setItem("ai-project-command-center-state-v1", "not valid json{{{{");
    const result = loadState();
    expect(result).toBeNull();
  });

  it("should return null when schema is invalid", () => {
    localStorage.setItem("ai-project-command-center-state-v1", JSON.stringify({ version: 2 }));
    const result = loadState();
    expect(result).toBeNull();
  });

  it("should save and load task count correctly", () => {
    saveState(testPayload);
    const loaded = loadState();
    expect(loaded?.tasks).toHaveLength(1);
  });

  it("should save and load theme correctly", () => {
    saveState(testPayload);
    const loaded = loadState();
    expect(loaded?.theme).toBe("dark");
  });

  it("should return null for invalid theme", () => {
    localStorage.setItem("ai-project-command-center-state-v1", JSON.stringify({ version: 1, tasks: [], logs: [], theme: "invalid" }));
    const result = loadState();
    expect(result).toBeNull();
  });
});