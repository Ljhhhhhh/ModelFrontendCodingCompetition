import { describe, expect, it } from "vitest";
import { buildDefaultWorkspace } from "../data";
import { buildInitialState, reducer } from "../reducer";
describe("reducer", () => {
    it("starts with the default Light theme", () => {
        const state = buildInitialState();
        expect(state.theme).toBe("light");
    });
    it("createTask grows the list to 11 tasks", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "createTask" });
        expect(state.tasks.length).toBe(11);
    });
    it("createTask gives the new task id t11", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "createTask" });
        const last = state.tasks[state.tasks.length - 1];
        expect(last.id).toBe("t11");
    });
    it("deleteTask removes the target task", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "deleteTask", payload: { id: "t2" } });
        expect(state.tasks.find((t) => t.id === "t2")).toBeUndefined();
    });
    it("deleting the currently selected task clears selection and draft", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        expect(state.selectedTaskId).toBe("t2");
        expect(state.form.draftTask).not.toBeNull();
        state = reducer(state, { type: "deleteTask", payload: { id: "t2" } });
        expect(state.selectedTaskId).toBeNull();
        expect(state.form.draftTask).toBeNull();
    });
    it("setTheme does not change the task count", () => {
        let state = buildInitialState();
        const before = state.tasks.length;
        state = reducer(state, { type: "setTheme", payload: "dark" });
        expect(state.tasks.length).toBe(before);
        expect(state.theme).toBe("dark");
    });
    it("loadStart sets loadStatus to loading", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "loadStart" });
        expect(state.loadStatus).toBe("loading");
    });
    it("loadError sets loadStatus error and stores message", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "loadError", payload: "boom" });
        expect(state.loadStatus).toBe("error");
        expect(state.errorMessage).toBe("boom");
    });
    it("saveStart sets saveStatus to loading", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "saveStart" });
        expect(state.saveStatus).toBe("loading");
    });
    it("importSuccess replaces the task list", () => {
        let state = buildInitialState();
        const fresh = buildDefaultWorkspace();
        const single = {
            ...fresh,
            tasks: [fresh.tasks[0]]
        };
        state = reducer(state, { type: "importSuccess", payload: single });
        expect(state.tasks.length).toBe(1);
        expect(state.tasks[0].id).toBe("t1");
    });
    it("clearFilters resets filter values", () => {
        let state = buildInitialState();
        state = reducer(state, {
            type: "setFilters",
            payload: { query: "abc", status: "Done" }
        });
        expect(state.filters.query).toBe("abc");
        state = reducer(state, { type: "clearFilters" });
        expect(state.filters.query).toBe("");
        expect(state.filters.status).toBe("all");
    });
});
