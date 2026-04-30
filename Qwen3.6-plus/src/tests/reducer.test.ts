import { describe, it, expect } from "vitest";
import { appReducer, initialState } from "../reducer";
import { AppState, WorkspacePayload } from "../types";
import { initialTasks, initialLogs, members } from "../data";

function makeState(overrides: Partial<AppState> = {}): AppState {
  return { ...initialState, ...overrides };
}

describe("appReducer", () => {
  it("creates a task, tasks length becomes 11", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "createTask" });
    expect(newState.tasks).toHaveLength(11);
  });

  it("creates a task with id t11", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "createTask" });
    const newTask = newState.tasks.find((t) => t.id === "t11");
    expect(newTask).toBeDefined();
  });

  it("deletes t2, tasks no longer contain t2", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(newState.tasks.find((t) => t.id === "t2")).toBeUndefined();
  });

  it("deletes selected task, selectedTaskId becomes null", () => {
    const state = makeState({ selectedTaskId: "t2" });
    const newState = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(newState.selectedTaskId).toBeNull();
  });

  it("deletes selected task, draftTask becomes null", () => {
    const state = makeState({
      selectedTaskId: "t2",
      form: { ...initialState.form, draftTask: initialTasks[1], originalTaskId: "t2" },
    });
    const newState = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(newState.form.draftTask).toBeNull();
  });

  it("changing theme does not change task count", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "setTheme", payload: "dark" });
    expect(newState.tasks).toHaveLength(state.tasks.length);
  });

  it("default theme is light", () => {
    expect(initialState.theme).toBe("light");
  });

  it("loadStart sets loadStatus to loading", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "loadStart" });
    expect(newState.loadStatus).toBe("loading");
  });

  it("loadError sets loadStatus to error and errorMessage is not empty", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "loadError", payload: "Failed to load" });
    expect(newState.loadStatus).toBe("error");
    expect(newState.errorMessage).toBeTruthy();
  });

  it("saveStart sets saveStatus to loading", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "saveStart" });
    expect(newState.saveStatus).toBe("loading");
  });

  it("importSuccess replaces task data", () => {
    const state = makeState();
    const newPayload: WorkspacePayload = {
      version: 1,
      tasks: [{ ...initialTasks[0], id: "t99", title: "Imported" }],
      logs: [],
      theme: "light",
    };
    const newState = appReducer(state, { type: "importSuccess", payload: newPayload });
    expect(newState.tasks).toHaveLength(1);
    expect(newState.tasks[0].id).toBe("t99");
  });
});
