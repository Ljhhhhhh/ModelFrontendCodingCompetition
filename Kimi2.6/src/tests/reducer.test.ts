import { describe, it, expect } from "vitest";
import { appReducer, initialState } from "../reducer";
import { initialTasks, initialLogs } from "../data";
import { WorkspacePayload } from "../types";

const defaultPayload: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: initialLogs,
  theme: "light",
};

describe("reducer", () => {
  it("creates task and count becomes 11", () => {
    const state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    const next = appReducer(state, { type: "createTask" });
    expect(next.tasks.length).toBe(11);
  });

  it("creates task with id t11", () => {
    const state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    const next = appReducer(state, { type: "createTask" });
    const newTask = next.tasks.find((t) => t.id === "t11");
    expect(newTask).toBeDefined();
  });

  it("deletes t2 and removes it from tasks", () => {
    const state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    const next = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(next.tasks.some((t) => t.id === "t2")).toBe(false);
  });

  it("deletes selected task and sets selectedTaskId to null", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const next = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(next.selectedTaskId).toBeNull();
  });

  it("deletes selected task and sets draftTask to null", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const next = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(next.form.draftTask).toBeNull();
  });

  it("theme toggle does not change task count", () => {
    const state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    const next = appReducer(state, { type: "setTheme", payload: "dark" });
    expect(next.tasks.length).toBe(state.tasks.length);
  });

  it("default theme is light", () => {
    expect(initialState.theme).toBe("light");
  });

  it("loadStart sets loadStatus to loading", () => {
    const next = appReducer(initialState, { type: "loadStart" });
    expect(next.loadStatus).toBe("loading");
  });

  it("loadError sets loadStatus to error and errorMessage is not empty", () => {
    const next = appReducer(initialState, { type: "loadError", payload: "fail" });
    expect(next.loadStatus).toBe("error");
    expect(next.errorMessage).toBe("fail");
  });

  it("saveStart sets saveStatus to loading", () => {
    const next = appReducer(initialState, { type: "saveStart" });
    expect(next.saveStatus).toBe("loading");
  });

  it("importSuccess replaces tasks", () => {
    const state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    const newPayload: WorkspacePayload = {
      version: 1,
      tasks: [{ ...(initialTasks[0]), id: "t99" }],
      logs: [],
      theme: "dark",
    };
    const next = appReducer(state, { type: "importSuccess", payload: newPayload });
    expect(next.tasks.length).toBe(1);
    expect(next.tasks[0].id).toBe("t99");
  });
});
