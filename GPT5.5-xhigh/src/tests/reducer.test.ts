import { describe, expect, it } from "vitest";
import { createDefaultWorkspace } from "../data";
import { createInitialState, reducer } from "../reducer";

describe("reducer", () => {
  it("creates a deterministic new task", () => {
    const state = reducer(createInitialState(), { type: "createTask" });
    expect(state.tasks).toHaveLength(11);
    expect(state.tasks[state.tasks.length - 1]?.id).toBe("t11");
  });

  it("deletes a selected task and clears selection and draft", () => {
    let state = reducer(createInitialState(), { type: "selectTask", payload: { id: "t2" } });
    state = reducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(state.tasks.some((task) => task.id === "t2")).toBe(false);
    expect(state.selectedTaskId).toBeNull();
    expect(state.form.draftTask).toBeNull();
  });

  it("does not change task count when changing theme", () => {
    const state = reducer(createInitialState(), { type: "setTheme", payload: "dark" });
    expect(state.tasks).toHaveLength(10);
  });

  it("uses Light as the default theme", () => {
    expect(createInitialState().theme).toBe("light");
  });

  it("tracks load and save status actions", () => {
    let state = reducer(createInitialState(), { type: "loadStart" });
    expect(state.loadStatus).toBe("loading");
    state = reducer(state, { type: "loadError", payload: "bad load" });
    expect(state.loadStatus).toBe("error");
    expect(state.errorMessage).toBeTruthy();
    state = reducer(state, { type: "saveStart" });
    expect(state.saveStatus).toBe("loading");
  });

  it("replaces task data on importSuccess", () => {
    const workspace = createDefaultWorkspace("dark");
    workspace.tasks = workspace.tasks.slice(0, 1);
    const state = reducer(createInitialState(), { type: "importSuccess", payload: workspace });
    expect(state.tasks).toHaveLength(1);
    expect(state.theme).toBe("dark");
  });
});
