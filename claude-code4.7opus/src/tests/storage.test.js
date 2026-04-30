import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildDefaultWorkspace } from "../data";
import { __STORAGE_KEY__, clearState, loadState, saveState } from "../storage";
describe("storage", () => {
    beforeEach(() => {
        window.localStorage.clear();
    });
    afterEach(() => {
        window.localStorage.clear();
    });
    it("returns null when localStorage has no entry", () => {
        expect(loadState()).toBeNull();
    });
    it("returns null when stored JSON is corrupted", () => {
        window.localStorage.setItem(__STORAGE_KEY__, "{not-json");
        expect(loadState()).toBeNull();
    });
    it("returns null when stored payload fails schema validation", () => {
        window.localStorage.setItem(__STORAGE_KEY__, JSON.stringify({ version: 1, tasks: "oops", logs: [], theme: "light" }));
        expect(loadState()).toBeNull();
    });
    it("saveState then loadState preserves task count", () => {
        const ws = buildDefaultWorkspace();
        saveState(ws);
        const loaded = loadState();
        expect(loaded?.tasks.length).toBe(ws.tasks.length);
    });
    it("saveState then loadState preserves theme", () => {
        const ws = { ...buildDefaultWorkspace(), theme: "dark" };
        saveState(ws);
        const loaded = loadState();
        expect(loaded?.theme).toBe("dark");
    });
    it("clearState removes the persisted entry", () => {
        saveState(buildDefaultWorkspace());
        clearState();
        expect(loadState()).toBeNull();
    });
    it("default workspace theme falls back to light", () => {
        expect(buildDefaultWorkspace().theme).toBe("light");
    });
});
