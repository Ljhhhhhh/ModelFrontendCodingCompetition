import { describe, it, expect } from "vitest";
import {
  validateWorkspacePayload,
  validateTaskDraft,
  normalizeTaskDraft,
} from "../validation";
import { members, initialTasks } from "../data";
import type { Task } from "../types";

const memberIds = new Set(members.map((m) => m.id));

describe("validateWorkspacePayload", () => {
  const validPayload = {
    version: 1,
    tasks: [initialTasks[0]],
    logs: [],
    theme: "light",
  };

  it("valid payload passes", () => {
    expect(validateWorkspacePayload(validPayload, memberIds)).toBeTruthy();
  });

  it("null fails", () => {
    expect(validateWorkspacePayload(null, memberIds)).toBeNull();
  });

  it("undefined fails", () => {
    expect(validateWorkspacePayload(undefined, memberIds)).toBeNull();
  });

  it("missing tasks fails", () => {
    const { tasks, ...rest } = validPayload;
    expect(validateWorkspacePayload(rest, memberIds)).toBeNull();
  });

  it("invalid status fails", () => {
    const bad = {
      ...validPayload,
      tasks: [{ ...initialTasks[0], status: "InvalidStatus" }],
    };
    expect(validateWorkspacePayload(bad, memberIds)).toBeNull();
  });

  it("invalid assigneeId fails", () => {
    const bad = {
      ...validPayload,
      tasks: [{ ...initialTasks[0], assigneeId: "nonexistent" }],
    };
    expect(validateWorkspacePayload(bad, memberIds)).toBeNull();
  });

  it("invalid theme fails", () => {
    const bad = { ...validPayload, theme: "blue" };
    expect(validateWorkspacePayload(bad as any, memberIds)).toBeNull();
  });

  it("invalid version fails", () => {
    const bad = { ...validPayload, version: 2 };
    expect(validateWorkspacePayload(bad as any, memberIds)).toBeNull();
  });

  it("string input fails", () => {
    expect(validateWorkspacePayload("string", memberIds)).toBeNull();
  });
});

describe("validateTaskDraft", () => {
  const validDraft: Task = { ...initialTasks[0] };

  it("title empty returns error", () => {
    const errors = validateTaskDraft({ ...validDraft, title: "" }, members);
    expect(errors.title).toBeDefined();
    expect(errors.title).toContain("required");
  });

  it("title whitespace only returns error", () => {
    const errors = validateTaskDraft({ ...validDraft, title: "   " }, members);
    expect(errors.title).toBeDefined();
  });

  it("title over 80 chars returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, title: "a".repeat(81) },
      members
    );
    expect(errors.title).toBeDefined();
    expect(errors.title).toContain("80");
  });

  it("description over 500 chars returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, description: "a".repeat(501) },
      members
    );
    expect(errors.description).toBeDefined();
  });

  it("progress over 100 returns error", () => {
    const errors = validateTaskDraft({ ...validDraft, progress: 101 }, members);
    expect(errors.progress).toBeDefined();
  });

  it("progress negative returns error", () => {
    const errors = validateTaskDraft({ ...validDraft, progress: -1 }, members);
    expect(errors.progress).toBeDefined();
  });

  it("estimateHours negative returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, estimateHours: -1 },
      members
    );
    expect(errors.estimateHours).toBeDefined();
  });

  it("estimateHours over 200 returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, estimateHours: 201 },
      members
    );
    expect(errors.estimateHours).toBeDefined();
  });

  it("invalid dueDate returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, dueDate: "not-a-date" },
      members
    );
    expect(errors.dueDate).toBeDefined();
  });

  it("invalid assigneeId returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, assigneeId: "nonexistent" },
      members
    );
    expect(errors.assigneeId).toBeDefined();
  });

  it("tags over 6 returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, tags: ["a", "b", "c", "d", "e", "f", "g"] },
      members
    );
    expect(errors.tags).toBeDefined();
  });

  it("tag over 20 chars returns error", () => {
    const errors = validateTaskDraft(
      { ...validDraft, tags: ["a".repeat(21)] },
      members
    );
    expect(errors.tags).toBeDefined();
  });
});

describe("normalizeTaskDraft", () => {
  it("trims title", () => {
    const result = normalizeTaskDraft({
      ...initialTasks[0],
      title: "  hello  ",
    });
    expect(result.title).toBe("hello");
  });

  it("trims description", () => {
    const result = normalizeTaskDraft({
      ...initialTasks[0],
      description: "  desc  ",
    });
    expect(result.description).toBe("desc");
  });

  it("filters empty tags", () => {
    const result = normalizeTaskDraft({
      ...initialTasks[0],
      tags: ["  ", "valid", "", "tag"],
    });
    expect(result.tags).toEqual(["valid", "tag"]);
  });

  it("handles empty tags array", () => {
    const result = normalizeTaskDraft({
      ...initialTasks[0],
      tags: [],
    });
    expect(result.tags).toEqual([]);
  });

  it("converts numeric fields to numbers", () => {
    const result = normalizeTaskDraft({
      ...initialTasks[0],
      progress: "50" as any,
      estimateHours: "10" as any,
    });
    expect(result.progress).toBe(50);
    expect(result.estimateHours).toBe(10);
  });

  it("does not remove validation-required errors", () => {
    const draft = { ...initialTasks[0], progress: -5 };
    const normalized = normalizeTaskDraft(draft);
    // normalizeTaskDraft should not silently fix -5 to 0
    // But Number(-5) is -5, so it stays as -5
    expect(normalized.progress).toBe(-5);
    // validateTaskDraft should catch it
    const errors = validateTaskDraft(normalized, members);
    expect(errors.progress).toBeDefined();
  });
});
