import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  fetchInitialWorkspace,
  saveWorkspace,
  importWorkspaceFromJson,
  MOCK_FLAGS,
} from "../mockApi";
import { DEFAULT_WORKSPACE_PAYLOAD } from "../data";

describe("mockApi", () => {
  beforeEach(() => {
    MOCK_FLAGS.failInitialLoad = false;
    MOCK_FLAGS.failSave = false;
    MOCK_FLAGS.failImport = false;
  });

  describe("fetchInitialWorkspace", () => {
    it("returns 10 tasks by default", async () => {
      const data = await fetchInitialWorkspace();
      expect(data.tasks).toHaveLength(10);
    });

    it("returns version 1", async () => {
      const data = await fetchInitialWorkspace();
      expect(data.version).toBe(1);
    });

    it("returns WorkspacePayload with theme", async () => {
      const data = await fetchInitialWorkspace();
      expect(data.theme).toBe("light");
    });

    it("does not depend on real network", async () => {
      const data = await fetchInitialWorkspace();
      expect(data).toBeDefined();
      expect(data.tasks).toBeDefined();
      expect(data.logs).toBeDefined();
    });
  });

  describe("saveWorkspace", () => {
    it("returns savedAt on success", async () => {
      const result = await saveWorkspace(DEFAULT_WORKSPACE_PAYLOAD);
      expect(result.ok).toBe(true);
      expect(result.savedAt).toBeDefined();
      expect(new Date(result.savedAt).getTime()).not.toBeNaN();
    });
  });

  describe("importWorkspaceFromJson", () => {
    const validPayload = {
      version: 1,
      tasks: DEFAULT_WORKSPACE_PAYLOAD.tasks.slice(0, 2),
      logs: [],
      theme: "light",
    };

    it("returns workspace for valid data", async () => {
      const result = await importWorkspaceFromJson(validPayload);
      expect(result.tasks).toHaveLength(2);
      expect(result.version).toBe(1);
    });

    it("rejects invalid data", async () => {
      await expect(importWorkspaceFromJson({})).rejects.toThrow();
    });

    it("rejects null", async () => {
      await expect(importWorkspaceFromJson(null)).rejects.toThrow();
    });

    it("does not depend on real network", async () => {
      const result = await importWorkspaceFromJson(validPayload);
      expect(result).toBeDefined();
    });
  });
});
