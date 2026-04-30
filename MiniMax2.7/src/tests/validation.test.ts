import { describe, it, expect } from "vitest";
import { validateTaskDraft, normalizeTaskDraft, validateWorkspacePayload } from "../validation";
import { members } from "../data";
import { Task } from "../types";

describe("validation", () => {
  const validTask: Task = {
    id: "t1",
    title: "Test Task",
    description: "Test description",
    status: "Todo",
    priority: "Medium",
    assigneeId: "m1",
    tags: ["test"],
    dueDate: "2026-01-20",
    estimateHours: 10,
    progress: 50,
    riskLevel: "Normal",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  };

  describe("validateTaskDraft", () => {
    it("should return no errors for valid task", () => {
      const errors = validateTaskDraft(validTask, members);
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it("should return error when title is empty", () => {
      const task = { ...validTask, title: "" };
      const errors = validateTaskDraft(task, members);
      expect(errors.title).toBeDefined();
    });

    it("should return error when title exceeds 80 characters", () => {
      const task = { ...validTask, title: "a".repeat(81) };
      const errors = validateTaskDraft(task, members);
      expect(errors.title).toBeDefined();
    });

    it("should return error when description exceeds 500 characters", () => {
      const task = { ...validTask, description: "a".repeat(501) };
      const errors = validateTaskDraft(task, members);
      expect(errors.description).toBeDefined();
    });

    it("should return error when progress exceeds 100", () => {
      const task = { ...validTask, progress: 101 };
      const errors = validateTaskDraft(task, members);
      expect(errors.progress).toBeDefined();
    });

    it("should return error when estimateHours is negative", () => {
      const task = { ...validTask, estimateHours: -1 };
      const errors = validateTaskDraft(task, members);
      expect(errors.estimateHours).toBeDefined();
    });

    it("should return error when assigneeId is not in members", () => {
      const task = { ...validTask, assigneeId: "invalid" };
      const errors = validateTaskDraft(task, members);
      expect(errors.assigneeId).toBeDefined();
    });

    it("should return error when dueDate is invalid format", () => {
      const task = { ...validTask, dueDate: "invalid" };
      const errors = validateTaskDraft(task, members);
      expect(errors.dueDate).toBeDefined();
    });

    it("should return error when tags exceed 6", () => {
      const task = { ...validTask, tags: ["1", "2", "3", "4", "5", "6", "7"] };
      const errors = validateTaskDraft(task, members);
      expect(errors.tags).toBeDefined();
    });

    it("should return error when tag exceeds 20 characters", () => {
      const task = { ...validTask, tags: ["a".repeat(21)] };
      const errors = validateTaskDraft(task, members);
      expect(errors.tags).toBeDefined();
    });
  });

  describe("normalizeTaskDraft", () => {
    it("should trim title and description", () => {
      const task = { ...validTask, title: "  Test  ", description: "  Test  " };
      const normalized = normalizeTaskDraft(task);
      expect(normalized.title).toBe("Test");
      expect(normalized.description).toBe("Test");
    });

    it("should filter empty tags", () => {
      const task = { ...validTask, tags: ["a", "", "b", ""] };
      const normalized = normalizeTaskDraft(task);
      expect(normalized.tags).toEqual(["a", "b"]);
    });

    it("should limit tags to 6", () => {
      const task = { ...validTask, tags: ["1", "2", "3", "4", "5", "6", "7", "8"] };
      const normalized = normalizeTaskDraft(task);
      expect(normalized.tags).toHaveLength(6);
    });
  });

  describe("validateWorkspacePayload", () => {
    it("should return workspace for valid payload", () => {
      const payload = {
        version: 1,
        tasks: [],
        logs: [],
        theme: "light"
      };
      const result = validateWorkspacePayload(payload);
      expect(result).not.toBeNull();
    });

    it("should return null for missing tasks", () => {
      const payload = {
        version: 1,
        logs: [],
        theme: "light"
      } as Record<string, unknown>;
      const result = validateWorkspacePayload(payload);
      expect(result).toBeNull();
    });

    it("should return null for invalid status", () => {
      const payload = {
        version: 1,
        tasks: [],
        logs: [],
        theme: "invalid"
      };
      const result = validateWorkspacePayload(payload);
      expect(result).toBeNull();
    });

    it("should return null for invalid version", () => {
      const payload = {
        version: 2,
        tasks: [],
        logs: [],
        theme: "light"
      };
      const result = validateWorkspacePayload(payload);
      expect(result).toBeNull();
    });
  });
});