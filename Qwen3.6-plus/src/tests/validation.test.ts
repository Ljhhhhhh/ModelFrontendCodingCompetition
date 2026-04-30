import { describe, it, expect } from "vitest";
import { validateWorkspacePayload, validateTaskDraft, normalizeTaskDraft } from "../validation";
import { initialTasks, members } from "../data";
import { Task, WorkspacePayload } from "../types";

describe("validateWorkspacePayload", () => {
  it("passes for valid initial data", () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: initialTasks,
      logs: [],
      theme: "light",
    };
    expect(() => validateWorkspacePayload(payload)).not.toThrow();
  });

  it("fails when tasks field is missing", () => {
    const payload = { version: 1, logs: [], theme: "light" };
    expect(() => validateWorkspacePayload(payload)).toThrow();
  });

  it("fails for invalid status", () => {
    const payload = {
      version: 1,
      tasks: [{ ...initialTasks[0], status: "Invalid" }],
      logs: [],
      theme: "light",
    };
    expect(() => validateWorkspacePayload(payload)).toThrow();
  });

  it("fails for invalid assigneeId type", () => {
    const payload = {
      version: 1,
      tasks: [{ ...initialTasks[0], assigneeId: 123 }],
      logs: [],
      theme: "light",
    };
    expect(() => validateWorkspacePayload(payload)).toThrow();
  });

  it("fails for invalid theme", () => {
    const payload = {
      version: 1,
      tasks: [],
      logs: [],
      theme: "invalid",
    };
    expect(() => validateWorkspacePayload(payload)).toThrow();
  });

  it("fails for invalid version", () => {
    const payload = {
      version: 2,
      tasks: [],
      logs: [],
      theme: "light",
    };
    expect(() => validateWorkspacePayload(payload)).toThrow();
  });
});

describe("validateTaskDraft", () => {
  const validDraft: Task = {
    id: "t1",
    title: "Valid task",
    description: "A valid description",
    status: "Todo",
    priority: "Medium",
    assigneeId: "m1",
    tags: ["test"],
    dueDate: "2026-02-01",
    estimateHours: 5,
    progress: 50,
    riskLevel: "Normal",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };

  it("returns error when title is empty", () => {
    const errors = validateTaskDraft({ ...validDraft, title: "" }, members);
    expect(errors.title).toBeTruthy();
  });

  it("returns error when title exceeds 80 chars", () => {
    const errors = validateTaskDraft({ ...validDraft, title: "a".repeat(81) }, members);
    expect(errors.title).toBeTruthy();
  });

  it("returns error when description exceeds 500 chars", () => {
    const errors = validateTaskDraft({ ...validDraft, description: "a".repeat(501) }, members);
    expect(errors.description).toBeTruthy();
  });

  it("returns error when progress exceeds 100", () => {
    const errors = validateTaskDraft({ ...validDraft, progress: 101 }, members);
    expect(errors.progress).toBeTruthy();
  });

  it("returns error when estimateHours is negative", () => {
    const errors = validateTaskDraft({ ...validDraft, estimateHours: -1 }, members);
    expect(errors.estimateHours).toBeTruthy();
  });

  it("returns error for invalid dueDate", () => {
    const errors = validateTaskDraft({ ...validDraft, dueDate: "not-a-date" }, members);
    expect(errors.dueDate).toBeTruthy();
  });

  it("returns error when tags exceed 6", () => {
    const errors = validateTaskDraft({ ...validDraft, tags: ["a", "b", "c", "d", "e", "f", "g"] }, members);
    expect(errors.tags).toBeTruthy();
  });
});

describe("normalizeTaskDraft", () => {
  it("trims title and description", () => {
    const draft: Task = {
      id: "t1",
      title: "  Trimmed  ",
      description: "  Desc  ",
      status: "Todo",
      priority: "Medium",
      assigneeId: "m1",
      tags: ["a", "  ", "b"],
      dueDate: "2026-02-01",
      estimateHours: 5,
      progress: 50,
      riskLevel: "Normal",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    const normalized = normalizeTaskDraft(draft);
    expect(normalized.title).toBe("Trimmed");
    expect(normalized.description).toBe("Desc");
    expect(normalized.tags).toEqual(["a", "b"]);
  });

  it("filters empty tags", () => {
    const draft: Task = {
      id: "t1",
      title: "Test",
      description: "Test",
      status: "Todo",
      priority: "Medium",
      assigneeId: "m1",
      tags: ["  ", "", "valid", "  "],
      dueDate: "2026-02-01",
      estimateHours: 5,
      progress: 50,
      riskLevel: "Normal",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    const normalized = normalizeTaskDraft(draft);
    expect(normalized.tags).toEqual(["valid"]);
  });
});
