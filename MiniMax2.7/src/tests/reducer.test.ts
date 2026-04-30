import { describe, it, expect } from "vitest";
import { appReducer, createInitialState } from "../reducer";
import { initialTasks } from "../data";

describe("reducer", () => {
  const initialState = createInitialState();

  it("should create task and increase task count to 11", () => {
    const state = appReducer(initialState, { type: "createTask" });
    expect(state.tasks).toHaveLength(11);
  });

  it("should create task with id t11", () => {
    const state = appReducer(initialState, { type: "createTask" });
    const newTask = state.tasks.find(t => !initialTasks.find(ot => ot.id === t.id));
    expect(newTask?.id).toBe("t11");
  });

  it("should delete t2 and not include it in tasks", () => {
    const state = appReducer(initialState, { type: "deleteTask", payload: { id: "t2" } });
    expect(state.tasks.find(t => t.id === "t2")).toBeUndefined();
  });

  it("should set selectedTaskId to null after deleting selected task", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t2" } });
    state = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(state.selectedTaskId).toBeNull();
  });

  it("should set draftTask to null after deleting selected task", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t2" } });
    state = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(state.form.draftTask).toBeNull();
  });

  it("should not change task count when setting theme", () => {
    const state = appReducer(initialState, { type: "setTheme", payload: "dark" });
    expect(state.tasks).toHaveLength(10);
  });

  it("should have light as default theme", () => {
    expect(initialState.theme).toBe("light");
  });

  it("should set loadStatus to loading after loadStart", () => {
    const state = appReducer(initialState, { type: "loadStart" });
    expect(state.loadStatus).toBe("loading");
  });

  it("should set loadStatus to error and errorMessage after loadError", () => {
    const state = appReducer(initialState, { type: "loadError", payload: "Test error" });
    expect(state.loadStatus).toBe("error");
    expect(state.errorMessage).toBe("Test error");
  });

  it("should set saveStatus to loading after saveStart", () => {
    const state = appReducer(initialState, { type: "saveStart" });
    expect(state.saveStatus).toBe("loading");
  });

  it("should replace tasks after importSuccess", () => {
    const newPayload = {
      version: 1 as const,
      tasks: [{ ...initialTasks[0], id: "imported-1", title: "Imported Task" }],
      logs: [],
      theme: "light" as const
    };
    const state = appReducer(initialState, { type: "importSuccess", payload: newPayload });
    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0].id).toBe("imported-1");
  });
});