import { describe, it, expect } from "vitest";
import { reducer, createInitialState } from "../reducer";
import type { AppState } from "../types";
import { members } from "../data";

function makeState(overrides?: Partial<AppState>): AppState {
  const base = createInitialState();
  return { ...base, ...overrides };
}

describe("reducer", () => {
  describe("createTask", () => {
    it("increases task count to 11", () => {
      const state = makeState();
      const next = reducer(state, { type: "createTask" });
      expect(next.tasks).toHaveLength(11);
    });

    it("new task has id t11", () => {
      const state = makeState();
      const next = reducer(state, { type: "createTask" });
      expect(next.tasks[10].id).toBe("t11");
    });

    it("new task is selected and draftTask is set", () => {
      const state = makeState();
      const next = reducer(state, { type: "createTask" });
      expect(next.selectedTaskId).toBe("t11");
      expect(next.form.draftTask).toBeTruthy();
      expect(next.form.draftTask!.id).toBe("t11");
    });

    it("second new task has id t12", () => {
      const initialState = makeState();
      const afterFirst = reducer(initialState, { type: "createTask" });
      const afterSecond = reducer(afterFirst, { type: "createTask" });
      expect(afterSecond.tasks[11].id).toBe("t12");
    });
  });

  describe("deleteTask", () => {
    it("removes task from list", () => {
      const state = makeState();
      const next = reducer(state, { type: "deleteTask", payload: { id: "t2" } });
      expect(next.tasks.find((t) => t.id === "t2")).toBeUndefined();
      expect(next.tasks).toHaveLength(9);
    });

    it("sets selectedTaskId to null if deleted task was selected", () => {
      const state = makeState({ selectedTaskId: "t2" });
      const next = reducer(state, { type: "deleteTask", payload: { id: "t2" } });
      expect(next.selectedTaskId).toBeNull();
    });

    it("sets draftTask to null if deleted task was selected", () => {
      const state = makeState({
        selectedTaskId: "t2",
        form: {
          draftTask: null,
          originalTaskId: "t2",
          isDirty: false,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      });
      const next = reducer(state, { type: "deleteTask", payload: { id: "t2" } });
      expect(next.form.draftTask).toBeNull();
    });

    it("adds activity log", () => {
      const state = makeState();
      const prevLogCount = state.logs.length;
      const next = reducer(state, { type: "deleteTask", payload: { id: "t2" } });
      expect(next.logs.length).toBeGreaterThan(prevLogCount);
    });
  });

  describe("theme", () => {
    it("default theme is light", () => {
      const state = createInitialState();
      expect(state.theme).toBe("light");
    });

    it("setTheme changes theme", () => {
      const state = makeState();
      const next = reducer(state, { type: "setTheme", payload: "dark" });
      expect(next.theme).toBe("dark");
    });

    it("changing theme does not change task count", () => {
      const state = makeState();
      const next = reducer(state, { type: "setTheme", payload: "dark" });
      expect(next.tasks).toHaveLength(10);
    });
  });

  describe("async status", () => {
    it("loadStart sets loadStatus to loading", () => {
      const state = makeState();
      const next = reducer(state, { type: "loadStart" });
      expect(next.loadStatus).toBe("loading");
    });

    it("loadError sets loadStatus to error and errorMessage is set", () => {
      const state = makeState();
      const next = reducer(state, {
        type: "loadError",
        payload: "Test error",
      });
      expect(next.loadStatus).toBe("error");
      expect(next.errorMessage).toBe("Test error");
    });

    it("loadSuccess sets tasks from payload", () => {
      const state = makeState();
      const payload = {
        version: 1 as const,
        tasks: [],
        logs: [],
        theme: "dark" as const,
      };
      const next = reducer(state, { type: "loadSuccess", payload });
      expect(next.tasks).toHaveLength(0);
      expect(next.theme).toBe("dark");
      expect(next.loadStatus).toBe("success");
    });

    it("saveStart sets saveStatus to loading", () => {
      const state = makeState();
      const next = reducer(state, { type: "saveStart" });
      expect(next.saveStatus).toBe("loading");
    });

    it("saveSuccess sets saveStatus to success", () => {
      const state = makeState();
      const next = reducer(state, {
        type: "saveSuccess",
        payload: { savedAt: "2026-01-15T00:00:00.000Z" },
      });
      expect(next.saveStatus).toBe("success");
    });

    it("importStart sets importStatus to loading", () => {
      const state = makeState();
      const next = reducer(state, { type: "importStart" });
      expect(next.importStatus).toBe("loading");
    });

    it("importSuccess replaces task data", () => {
      const state = makeState();
      const payload = {
        version: 1 as const,
        tasks: [state.tasks[0]],
        logs: [],
        theme: "light" as const,
      };
      const next = reducer(state, { type: "importSuccess", payload });
      expect(next.tasks).toHaveLength(1);
      expect(next.importStatus).toBe("success");
    });

    it("importSuccess clears selectedTaskId and draftTask", () => {
      const baseState = makeState();
      const stateWithSelection = makeState({
        selectedTaskId: "t1",
        form: {
          draftTask: baseState.tasks[0],
          originalTaskId: "t1",
          isDirty: true,
          touchedFields: {},
          fieldErrors: {},
          isSubmitting: false,
        },
      });
      const payload = {
        version: 1 as const,
        tasks: [...stateWithSelection.tasks],
        logs: [...stateWithSelection.logs],
        theme: "light" as const,
      };
      const next = reducer(stateWithSelection, { type: "importSuccess", payload });
      expect(next.selectedTaskId).toBeNull();
      expect(next.form.draftTask).toBeNull();
    });
  });

  describe("filters", () => {
    it("setFilters merges partial filters", () => {
      const state = makeState();
      const next = reducer(state, {
        type: "setFilters",
        payload: { status: "Done" },
      });
      expect(next.filters.status).toBe("Done");
      expect(next.filters.priority).toBe("all");
    });

    it("clearFilters resets all filters", () => {
      const state = makeState({
        filters: {
          query: "test",
          status: "Done",
          priority: "High",
          assigneeId: "m1",
          riskLevel: "At Risk",
          tag: "ai",
        },
      });
      const next = reducer(state, { type: "clearFilters" });
      expect(next.filters.query).toBe("");
      expect(next.filters.status).toBe("all");
    });
  });

  describe("form", () => {
    it("selectTask sets draftTask from task", () => {
      const state = makeState();
      const next = reducer(state, { type: "selectTask", payload: { id: "t1" } });
      expect(next.selectedTaskId).toBe("t1");
      expect(next.form.draftTask).toBeTruthy();
      expect(next.form.draftTask!.title).toBe("Define launch success metrics");
      expect(next.form.isDirty).toBe(false);
    });

    it("editDraftField marks form as dirty", () => {
      let state = makeState();
      state = reducer(state, { type: "selectTask", payload: { id: "t1" } });
      state = reducer(state, {
        type: "editDraftField",
        payload: { field: "title", value: "New title" },
      });
      expect(state.form.isDirty).toBe(true);
      expect(state.form.draftTask!.title).toBe("New title");
    });

    it("cancelDraft restores original task", () => {
      let state = makeState();
      state = reducer(state, { type: "selectTask", payload: { id: "t1" } });
      state = reducer(state, {
        type: "editDraftField",
        payload: { field: "title", value: "New title" },
      });
      state = reducer(state, { type: "cancelDraft" });
      expect(state.form.draftTask!.title).toBe("Define launch success metrics");
      expect(state.form.isDirty).toBe(false);
    });
  });
});
