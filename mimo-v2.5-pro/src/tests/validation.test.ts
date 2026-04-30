import { describe, it, expect } from "vitest";
import { validateWorkspacePayload, validateTaskDraft, normalizeTaskDraft } from "../validation";
import { initialTasks, initialLogs, members } from "../data";
import type { Task, WorkspacePayload } from "../types";

const validPayload: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: initialLogs,
  theme: "light",
};

const validTask: Task = {
  id: "t1",
  title: "Test task",
  description: "A test task",
  status: "Todo",
  priority: "Medium",
  assigneeId: "m1",
  tags: ["test"],
  dueDate: "2026-01-20",
  estimateHours: 5,
  progress: 50,
  riskLevel: "Normal",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("validateWorkspacePayload", () => {
  it("valid payload passes", () => {
    expect(validateWorkspacePayload(validPayload)).toBe(true);
  });

  it("missing tasks field fails", () => {
    expect(validateWorkspacePayload({ version: 1, logs: [], theme: "light" })).toBe(false);
  });

  it("invalid status fails", () => {
    const bad = { ...validPayload, tasks: [{ ...initialTasks[0], status: "Invalid" }] };
    expect(validateWorkspacePayload(bad)).toBe(false);
  });

  it("invalid assigneeId type fails", () => {
    const bad = { ...validPayload, tasks: [{ ...initialTasks[0], assigneeId: 123 }] };
    expect(validateWorkspacePayload(bad)).toBe(false);
  });

  it("invalid theme fails", () => {
    const bad = { ...validPayload, theme: "blue" };
    expect(validateWorkspacePayload(bad)).toBe(false);
  });

  it("invalid version fails", () => {
    const bad = { ...validPayload, version: 2 };
    expect(validateWorkspacePayload(bad)).toBe(false);
  });
});

describe("validateTaskDraft", () => {
  it("empty title returns field error", () => {
    const errors = validateTaskDraft({ ...validTask, title: "" }, members);
    expect(errors.title).toBeDefined();
  });

  it("title over 80 chars returns field error", () => {
    const errors = validateTaskDraft(
      { ...validTask, title: "a".repeat(81) },
      members
    );
    expect(errors.title).toBeDefined();
  });

  it("description over 500 chars returns field error", () => {
    const errors = validateTaskDraft(
      { ...validTask, description: "a".repeat(501) },
      members
    );
    expect(errors.description).toBeDefined();
  });

  it("progress over 100 returns field error", () => {
    const errors = validateTaskDraft({ ...validTask, progress: 101 }, members);
    expect(errors.progress).toBeDefined();
  });

  it("negative estimateHours returns field error", () => {
    const errors = validateTaskDraft({ ...validTask, estimateHours: -1 }, members);
    expect(errors.estimateHours).toBeDefined();
  });

  it("invalid dueDate returns field error", () => {
    const errors = validateTaskDraft({ ...validTask, dueDate: "not-a-date" }, members);
    expect(errors.dueDate).toBeDefined();
  });

  it("more than 6 tags returns field error", () => {
    const errors = validateTaskDraft(
      { ...validTask, tags: ["a", "b", "c", "d", "e", "f", "g"] },
      members
    );
    expect(errors.tags).toBeDefined();
  });
});

describe("normalizeTaskDraft", () => {
  it("trims and filters empty tags", () => {
    const result = normalizeTaskDraft({
      ...validTask,
      tags: ["  hello ", "", " world  ", "  "],
    });
    expect(result.tags).toEqual(["hello", "world"]);
  });
});
