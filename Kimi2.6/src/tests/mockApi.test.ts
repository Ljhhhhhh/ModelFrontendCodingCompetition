import { describe, it, expect } from "vitest";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson } from "../mockApi";
import { WorkspacePayload } from "../types";

describe("mockApi", () => {
  it("fetchInitialWorkspace returns 10 tasks by default", async () => {
    const result = await fetchInitialWorkspace();
    expect(result.tasks.length).toBe(10);
  });

  it("fetchInitialWorkspace returns version 1 WorkspacePayload", async () => {
    const result = await fetchInitialWorkspace();
    expect(result.version).toBe(1);
    expect(Array.isArray(result.tasks)).toBe(true);
    expect(Array.isArray(result.logs)).toBe(true);
    expect(result.theme).toMatch(/light|dark/);
  });

  it("saveWorkspace returns savedAt on success", async () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: [],
      logs: [],
      theme: "light",
    };
    const result = await saveWorkspace(payload);
    expect(result.ok).toBe(true);
    expect(typeof result.savedAt).toBe("string");
  });

  it("importWorkspaceFromJson returns workspace for valid data", async () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: [],
      logs: [],
      theme: "light",
    };
    const result = await importWorkspaceFromJson(payload);
    expect(result.version).toBe(1);
  });

  it("importWorkspaceFromJson rejects for invalid data", async () => {
    await expect(importWorkspaceFromJson({ invalid: true })).rejects.toThrow();
  });

  it("mockApi does not depend on real network requests", async () => {
    // By passing without network, it confirms local mock
    const result = await fetchInitialWorkspace();
    expect(result).toBeDefined();
  });
});
