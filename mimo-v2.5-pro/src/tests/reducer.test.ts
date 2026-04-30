import { describe, it, expect } from "vitest";
import { appReducer, initialState } from "../reducer";
import { initialTasks, initialLogs } from "../data";
import type { AppState, WorkspacePayload } from "../types";

function stateWithTasks(): AppState {
  return {
    ...initialState,
    tasks: [...initialTasks],
    logs: [...initialLogs],
    loadStatus: "success",
  };
}

describe("appReducer", () => {
  it("createTask increases task count to 11", () => {
    const state = stateWithTasks();
    const next = appReducer(state, { type: "createTask" });
    expect(next.tasks).toHaveLength(11);
  });

  it("createTask generates id t11", () => {
    const state = stateWithTasks();
    const next = appReducer(state, { type: "createTask" });
    const newTask = next.tasks[next.tasks.length - 1];
    expect(newTask.id).toBe("t11");
  });

  it("deleteTask removes t2 from task list", () => {
    const state = stateWithTasks();
    const next = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(next.tasks.find((t) => t.id === "t2")).toBeUndefined();
    expect(next.tasks).toHaveLength(9);
  });

  it("deleting selected task sets selectedTaskId to null", () => {
    const state = { ...stateWithTasks(), selectedTaskId: "t2" };
    const next = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(next.selectedTaskId).toBeNull();
  });

  it("deleting selected task sets draftTask to null", () => {
    const state = {
      ...stateWithTasks(),
      selectedTaskId: "t2",
      form: {
        ...initialState.form,
        draftTask: initialTasks[1],
        originalTaskId: "t2",
      },
    };
    const next = appReducer(state, { type: "deleteTask", payload: { id: "t2" } });
    expect(next.form.draftTask).toBeNull();
  });

  it("setTheme does not change task count", () => {
    const state = stateWithTasks();
    const next = appReducer(state, { type: "setTheme", payload: "dark" });
    expect(next.tasks).toHaveLength(10);
  });

  it("default theme is light", () => {
    expect(initialState.theme).toBe("light");
  });

  it("loadStart sets loadStatus to loading", () => {
    const next = appReducer(initialState, { type: "loadStart" });
    expect(next.loadStatus).toBe("loading");
  });

  it("loadError sets loadStatus to error with message", () => {
    const next = appReducer(initialState, {
      type: "loadError",
      payload: "Test error",
    });
    expect(next.loadStatus).toBe("error");
    expect(next.errorMessage).toBe("Test error");
  });

  it("saveStart sets saveStatus to loading", () => {
    const next = appReducer(initialState, { type: "saveStart" });
    expect(next.saveStatus).toBe("loading");
  });

  it("importSuccess replaces task data", () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: [initialTasks[0]],
      logs: [],
      theme: "dark",
    };
    const next = appReducer(stateWithTasks(), {
      type: "importSuccess",
      payload,
    });
    expect(next.tasks).toHaveLength(1);
    expect(next.tasks[0].id).toBe("t1");
  });
});
