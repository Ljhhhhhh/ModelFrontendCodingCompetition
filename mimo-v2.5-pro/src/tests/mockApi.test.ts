import { describe, it, expect, beforeEach } from "vitest";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson, MOCK_FLAGS } from "../mockApi";
import { initialTasks } from "../data";

beforeEach(() => {
  MOCK_FLAGS.failInitialLoad = false;
  MOCK_FLAGS.failSave = false;
  MOCK_FLAGS.failImport = false;
});

describe("mockApi", () => {
  it("fetchInitialWorkspace returns 10 tasks", async () => {
    const result = await fetchInitialWorkspace();
    expect(result.tasks).toHaveLength(10);
  });

  it("fetchInitialWorkspace returns version 1 WorkspacePayload", async () => {
    const result = await fetchInitialWorkspace();
    expect(result.version).toBe(1);
    expect(result).toHaveProperty("tasks");
    expect(result).toHaveProperty("logs");
    expect(result).toHaveProperty("theme");
  });

  it("saveWorkspace returns savedAt on success", async () => {
    const result = await saveWorkspace({
      version: 1,
      tasks: initialTasks,
      logs: [],
      theme: "light",
    });
    expect(result.ok).toBe(true);
    expect(result.savedAt).toBeDefined();
    expect(typeof result.savedAt).toBe("string");
  });

  it("importWorkspaceFromJson returns valid workspace for valid data", async () => {
    const valid = {
      version: 1,
      tasks: initialTasks,
      logs: [],
      theme: "light" as const,
    };
    const result = await importWorkspaceFromJson(valid);
    expect(result.tasks).toHaveLength(10);
  });

  it("importWorkspaceFromJson rejects invalid data", async () => {
    await expect(importWorkspaceFromJson({ invalid: true })).rejects.toThrow();
  });

  it("mock API does not depend on real network requests", async () => {
    const result = await fetchInitialWorkspace();
    expect(result).toBeDefined();
    expect(result.tasks).toBeDefined();
  });
});
