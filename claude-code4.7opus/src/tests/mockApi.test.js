import { describe, expect, it } from "vitest";
import { buildDefaultWorkspace } from "../data";
import { fetchInitialWorkspace, importWorkspaceFromJson, saveWorkspace, MOCK_FLAGS } from "../mockApi";
describe("mockApi", () => {
    it("fetchInitialWorkspace returns 10 initial tasks", async () => {
        const ws = await fetchInitialWorkspace();
        expect(ws.tasks.length).toBe(10);
    });
    it("fetchInitialWorkspace returns version 1", async () => {
        const ws = await fetchInitialWorkspace();
        expect(ws.version).toBe(1);
    });
    it("saveWorkspace returns a savedAt timestamp", async () => {
        const result = await saveWorkspace(buildDefaultWorkspace());
        expect(result.ok).toBe(true);
        expect(typeof result.savedAt).toBe("string");
    });
    it("importWorkspaceFromJson resolves for valid input", async () => {
        const ws = await importWorkspaceFromJson(buildDefaultWorkspace());
        expect(ws.tasks.length).toBeGreaterThan(0);
    });
    it("importWorkspaceFromJson rejects garbage input", async () => {
        await expect(importWorkspaceFromJson({ nonsense: true })).rejects.toThrow();
    });
    it("does not depend on real network requests by default", () => {
        expect(MOCK_FLAGS.failInitialLoad).toBe(false);
        expect(MOCK_FLAGS.failSave).toBe(false);
        expect(MOCK_FLAGS.failImport).toBe(false);
    });
});
