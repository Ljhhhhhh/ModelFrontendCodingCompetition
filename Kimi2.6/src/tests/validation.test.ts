import { describe, it, expect } from "vitest";
import { validateWorkspacePayload, validateTaskDraft, normalizeTaskDraft } from "../validation";
import { initialTasks, members } from "../data";
import { WorkspacePayload, Task } from "../types";

const validPayload: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: [
    { id: "l1", type: "create", message: "test", timestamp: "2026-01-01T00:00:00.000Z" },
  ],
  theme: "light",
};

describe("validation", () => {
  it("valid import data passes validation", () => {
    expect(validateWorkspacePayload(validPayload)).toBe(true);
  });

  it("missing tasks field fails validation", () => {
    const payload = { ...validPayload, tasks: undefined };
    expect(validateWorkspacePayload(payload)).toBe(false);
  });

  it("invalid status fails validation", () => {
    const payload: WorkspacePayload = {
      ...validPayload,
      tasks: [{ ...(initialTasks[0]), status: "Invalid" as any }],
    };
    expect(validateWorkspacePayload(payload)).toBe(false);
  });

  it("invalid assigneeId fails validation", () => {
    const payload: WorkspacePayload = {
      ...validPayload,
      tasks: [{ ...(initialTasks[0]), assigneeId: "m99" }],
    };
    expect(validateWorkspacePayload(payload)).toBe(false);
  });

  it("invalid theme fails validation", () => {
    const payload = { ...validPayload, theme: "blue" };
    expect(validateWorkspacePayload(payload)).toBe(false);
  });

  it("invalid version fails validation", () => {
    const payload = { ...validPayload, version: 2 };
    expect(validateWorkspacePayload(payload)).toBe(false);
  });

  it("empty title returns field error", () => {
    const draft: Task = { ...initialTasks[0], title: "   " };
    const errors = validateTaskDraft(draft, members);
    expect(errors.title).toBeDefined();
  });

  it("title over 80 chars returns field error", () => {
    const draft: Task = { ...initialTasks[0], title: "a".repeat(81) };
    const errors = validateTaskDraft(draft, members);
    expect(errors.title).toBeDefined();
  });

  it("description over 500 chars returns field error", () => {
    const draft: Task = { ...initialTasks[0], description: "a".repeat(501) };
    const errors = validateTaskDraft(draft, members);
    expect(errors.description).toBeDefined();
  });

  it("progress over 100 returns field error", () => {
    const draft: Task = { ...initialTasks[0], progress: 101 };
    const errors = validateTaskDraft(draft, members);
    expect(errors.progress).toBeDefined();
  });

  it("negative estimateHours returns field error", () => {
    const draft: Task = { ...initialTasks[0], estimateHours: -1 };
    const errors = validateTaskDraft(draft, members);
    expect(errors.estimateHours).toBeDefined();
  });

  it("invalid dueDate returns field error", () => {
    const draft: Task = { ...initialTasks[0], dueDate: "not-a-date" };
    const errors = validateTaskDraft(draft, members);
    expect(errors.dueDate).toBeDefined();
  });

  it("tags over 6 returns field error", () => {
    const draft: Task = { ...initialTasks[0], tags: ["a", "b", "c", "d", "e", "f", "g"] };
    const errors = validateTaskDraft(draft, members);
    expect(errors.tags).toBeDefined();
  });

  it("normalizeTaskDraft trims and filters empty tags", () => {
    const draft: Task = { ...initialTasks[0], tags: ["  a  ", "", "  ", "b"] };
    const normalized = normalizeTaskDraft(draft);
    expect(normalized.tags).toEqual(["a", "b"]);
  });
});
