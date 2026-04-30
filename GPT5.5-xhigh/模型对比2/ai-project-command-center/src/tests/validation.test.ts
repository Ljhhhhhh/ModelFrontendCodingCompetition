import { describe, expect, it } from "vitest";
import { createDefaultWorkspace, initialTasks, members } from "../data";
import type { Task, WorkspacePayload } from "../types";
import {
  normalizeTaskDraft,
  validateTaskDraft,
  validateWorkspacePayload
} from "../validation";

describe("validation", () => {
  it("accepts a valid workspace payload", () => {
    expect(validateWorkspacePayload(createDefaultWorkspace("light")).ok).toBe(true);
  });

  it("rejects missing tasks", () => {
    expect(validateWorkspacePayload({ version: 1, logs: [], theme: "light" }).ok).toBe(false);
  });

  it("rejects invalid task status", () => {
    const payload = createDefaultWorkspace("light") as WorkspacePayload;
    payload.tasks[0] = { ...payload.tasks[0], status: "Bad" as Task["status"] };
    expect(validateWorkspacePayload(payload).ok).toBe(false);
  });

  it("rejects invalid assigneeId", () => {
    const payload = createDefaultWorkspace("light");
    payload.tasks[0] = { ...payload.tasks[0], assigneeId: "missing" };
    expect(validateWorkspacePayload(payload).ok).toBe(false);
  });

  it("rejects invalid theme and version", () => {
    expect(validateWorkspacePayload({ ...createDefaultWorkspace("light"), theme: "blue" }).ok).toBe(false);
    expect(validateWorkspacePayload({ ...createDefaultWorkspace("light"), version: 2 }).ok).toBe(false);
  });

  it("validates task draft field rules", () => {
    const base = initialTasks[0];
    expect(validateTaskDraft({ ...base, title: "" }, members).title).toBeTruthy();
    expect(validateTaskDraft({ ...base, title: "x".repeat(81) }, members).title).toBeTruthy();
    expect(validateTaskDraft({ ...base, description: "x".repeat(501) }, members).description).toBeTruthy();
    expect(validateTaskDraft({ ...base, progress: 101 }, members).progress).toBeTruthy();
    expect(validateTaskDraft({ ...base, estimateHours: -1 }, members).estimateHours).toBeTruthy();
    expect(validateTaskDraft({ ...base, dueDate: "2026-99-99" }, members).dueDate).toBeTruthy();
    expect(validateTaskDraft({ ...base, tags: ["a", "b", "c", "d", "e", "f", "g"] }, members).tags).toBeTruthy();
  });

  it("normalizes draft strings, numbers, and tags", () => {
    const draft = {
      ...initialTasks[0],
      title: "  Trim me  ",
      description: "  Description  ",
      progress: "45" as unknown as number,
      estimateHours: "8" as unknown as number,
      tags: [" ai ", "", " ux "] as string[]
    };
    expect(normalizeTaskDraft(draft)).toMatchObject({
      title: "Trim me",
      description: "Description",
      progress: 45,
      estimateHours: 8,
      tags: ["ai", "ux"]
    });
  });
});
