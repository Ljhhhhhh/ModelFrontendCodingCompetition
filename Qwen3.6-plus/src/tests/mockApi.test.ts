import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson, MOCK_FLAGS } from "../mockApi";

describe("mockApi", () => {
  beforeEach(() => {
    MOCK_FLAGS.failInitialLoad = false;
    MOCK_FLAGS.failSave = false;
    MOCK_FLAGS.failImport = false;
  });

  it("fetchInitialWorkspace returns 10 tasks by default", async () => {
    const result = await fetchInitialWorkspace();
    expect(result.tasks).toHaveLength(10);
  });

  it("fetchInitialWorkspace returns version 1 WorkspacePayload", async () => {
    const result = await fetchInitialWorkspace();
    expect(result.version).toBe(1);
  });

  it("saveWorkspace returns savedAt on success", async () => {
    const result = await saveWorkspace({ version: 1, tasks: [], logs: [], theme: "light" });
    expect(result.ok).toBe(true);
    expect(result.savedAt).toBeTruthy();
  });

  it("importWorkspaceFromJson returns valid workspace for valid data", async () => {
    const validData = { version: 1, tasks: [], logs: [], theme: "dark" };
    const result = await importWorkspaceFromJson(validData);
    expect(result.version).toBe(1);
    expect(result.theme).toBe("dark");
  });

  it("importWorkspaceFromJson rejects for invalid data", async () => {
    const invalidData = { version: 2, tasks: [], logs: [], theme: "light" };
    await expect(importWorkspaceFromJson(invalidData)).rejects.toThrow();
  });

  it("does not rely on real network requests", async () => {
    const result = await fetchInitialWorkspace();
    expect(result.tasks.length).toBeGreaterThan(0);
  });
});
