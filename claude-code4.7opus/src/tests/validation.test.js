import { describe, expect, it } from "vitest";
import { buildDefaultWorkspace, members } from "../data";
import { normalizeTaskDraft, validateTaskDraft, validateWorkspacePayload } from "../validation";
const baseTask = {
    id: "t99",
    title: "A real task",
    description: "Some details",
    status: "Todo",
    priority: "Medium",
    assigneeId: "m1",
    tags: ["a"],
    dueDate: "2026-01-30",
    estimateHours: 4,
    progress: 50,
    riskLevel: "Normal",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
};
describe("validateWorkspacePayload", () => {
    it("accepts a valid workspace", () => {
        const ws = buildDefaultWorkspace();
        const result = validateWorkspacePayload(ws);
        expect(result.ok).toBe(true);
    });
    it("rejects when tasks field is missing", () => {
        const ws = { ...buildDefaultWorkspace() };
        delete ws.tasks;
        const result = validateWorkspacePayload(ws);
        expect(result.ok).toBe(false);
    });
    it("rejects an invalid status value", () => {
        const ws = buildDefaultWorkspace();
        const broken = {
            ...ws,
            tasks: [{ ...ws.tasks[0], status: "WeirdStatus" }]
        };
        const result = validateWorkspacePayload(broken);
        expect(result.ok).toBe(false);
    });
    it("rejects an unknown assigneeId", () => {
        const ws = buildDefaultWorkspace();
        const broken = {
            ...ws,
            tasks: [{ ...ws.tasks[0], assigneeId: "ghost" }]
        };
        const result = validateWorkspacePayload(broken);
        expect(result.ok).toBe(false);
    });
    it("rejects an invalid theme", () => {
        const ws = buildDefaultWorkspace();
        const broken = { ...ws, theme: "neon" };
        const result = validateWorkspacePayload(broken);
        expect(result.ok).toBe(false);
    });
    it("rejects an unsupported version", () => {
        const ws = buildDefaultWorkspace();
        const broken = { ...ws, version: 2 };
        const result = validateWorkspacePayload(broken);
        expect(result.ok).toBe(false);
    });
});
describe("validateTaskDraft", () => {
    it("flags an empty title", () => {
        const errors = validateTaskDraft({ ...baseTask, title: "  " }, members);
        expect(errors.title).toBeTruthy();
    });
    it("flags a title over 80 characters", () => {
        const errors = validateTaskDraft({ ...baseTask, title: "x".repeat(81) }, members);
        expect(errors.title).toBeTruthy();
    });
    it("flags a description over 500 characters", () => {
        const errors = validateTaskDraft({ ...baseTask, description: "x".repeat(501) }, members);
        expect(errors.description).toBeTruthy();
    });
    it("flags progress over 100", () => {
        const errors = validateTaskDraft({ ...baseTask, progress: 120 }, members);
        expect(errors.progress).toBeTruthy();
    });
    it("flags negative estimateHours", () => {
        const errors = validateTaskDraft({ ...baseTask, estimateHours: -3 }, members);
        expect(errors.estimateHours).toBeTruthy();
    });
    it("flags an invalid dueDate", () => {
        const errors = validateTaskDraft({ ...baseTask, dueDate: "not-a-date" }, members);
        expect(errors.dueDate).toBeTruthy();
    });
    it("flags more than 6 tags", () => {
        const errors = validateTaskDraft({ ...baseTask, tags: ["a", "b", "c", "d", "e", "f", "g"] }, members);
        expect(errors.tags).toBeTruthy();
    });
    it("flags an unknown assigneeId", () => {
        const errors = validateTaskDraft({ ...baseTask, assigneeId: "ghost" }, members);
        expect(errors.assigneeId).toBeTruthy();
    });
});
describe("normalizeTaskDraft", () => {
    it("trims title/description and filters empty tags", () => {
        const result = normalizeTaskDraft({
            ...baseTask,
            title: "  hi  ",
            description: "  desc  ",
            tags: ["a", " ", "b ", ""]
        });
        expect(result.title).toBe("hi");
        expect(result.description).toBe("desc");
        expect(result.tags).toEqual(["a", "b"]);
    });
});
