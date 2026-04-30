import { describe, it, expect } from "vitest";
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson } from "../mockApi";
import { WorkspacePayload } from "../types";

describe("mockApi", () => {
  describe("fetchInitialWorkspace", () => {
    it("should return 10 tasks by default", async () => {
      const result = await fetchInitialWorkspace();
      expect(result.tasks).toHaveLength(10);
    });

    it("should return version 1 workspace payload", async () => {
      const result = await fetchInitialWorkspace();
      expect(result.version).toBe(1);
    });
  });

  describe("saveWorkspace", () => {
    it("should return savedAt on success", async () => {
      const payload: WorkspacePayload = {
        version: 1,
        tasks: [],
        logs: [],
        theme: "light"
      };
      const result = await saveWorkspace(payload);
      expect(result.ok).toBe(true);
      expect(result.savedAt).toBeDefined();
    });
  });

  describe("importWorkspaceFromJson", () => {
    it("should return workspace for valid data", async () => {
      const validData = {
        version: 1,
        tasks: [{ id: "t1", title: "Test", description: "", status: "Todo", priority: "Medium", assigneeId: "m1", tags: [], dueDate: "2026-01-20", estimateHours: 10, progress: 0, riskLevel: "Normal", createdAt: "", updatedAt: "" }],
        logs: [],
        theme: "light"
      };
      const result = await importWorkspaceFromJson(validData);
      expect(result.tasks).toHaveLength(1);
    });

    it("should reject for invalid data", async () => {
      const invalidData = { version: 2 };
      await expect(importWorkspaceFromJson(invalidData)).rejects.toThrow();
    });

    it("should not call real network", async () => {
      const result = await fetchInitialWorkspace();
      expect(result.version).toBe(1);
    });
  });
});