import { describe, it, expect } from "vitest";
import { appReducer, initialState } from "../reducer";
import { initialTasks, members } from "../data";
import { validateTaskDraft, normalizeTaskDraft } from "../validation";
import type { AppState, Task } from "../types";

function stateWithTasks(): AppState {
  return {
    ...initialState,
    tasks: [...initialTasks],
    logs: [],
    members,
    loadStatus: "success",
  };
}

const validTask: Task = initialTasks[1]; // t2

describe("form behavior via reducer", () => {
  it("selectTask generates draftTask", () => {
    const state = stateWithTasks();
    const next = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    expect(next.form.draftTask).not.toBeNull();
    expect(next.form.draftTask!.title).toBe(validTask.title);
  });

  it("editing draft does not modify formal task list", () => {
    const state = stateWithTasks();
    const next = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const next2 = appReducer(next, {
      type: "editDraftField",
      payload: { field: "title", value: "Modified title" },
    });
    expect(next2.form.draftTask!.title).toBe("Modified title");
    expect(next2.tasks.find((t) => t.id === "t2")!.title).toBe(validTask.title);
  });

  it("cancelDraft restores original task data", () => {
    const state = stateWithTasks();
    let next = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    next = appReducer(next, {
      type: "editDraftField",
      payload: { field: "title", value: "Changed" },
    });
    next = appReducer(next, { type: "cancelDraft" });
    expect(next.form.draftTask!.title).toBe(validTask.title);
  });

  it("submitDraftSuccess updates formal task", () => {
    const state = stateWithTasks();
    let next = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const updatedTask: Task = { ...next.form.draftTask!, title: "Updated via submit" };
    next = appReducer(next, { type: "submitDraftSuccess", payload: updatedTask });
    expect(next.tasks.find((t) => t.id === "t2")!.title).toBe("Updated via submit");
  });

  it("submitDraftSuccess clears dirty state", () => {
    const state = stateWithTasks();
    let next = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    next = appReducer(next, {
      type: "editDraftField",
      payload: { field: "title", value: "Changed" },
    });
    expect(next.form.isDirty).toBe(true);
    const updatedTask: Task = { ...next.form.draftTask!, title: "Changed" };
    next = appReducer(next, { type: "submitDraftSuccess", payload: updatedTask });
    expect(next.form.isDirty).toBe(false);
  });

  it("editDraftField sets isDirty to true", () => {
    const state = stateWithTasks();
    let next = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    expect(next.form.isDirty).toBe(false);
    next = appReducer(next, {
      type: "editDraftField",
      payload: { field: "title", value: "New" },
    });
    expect(next.form.isDirty).toBe(true);
  });
});

describe("validateTaskDraft", () => {
  it("empty title returns error", () => {
    const draft: Task = { ...validTask, title: "" };
    const errors = validateTaskDraft(draft, members);
    expect(errors.title).toBeDefined();
  });

  it("progress over 100 returns error", () => {
    const draft: Task = { ...validTask, progress: 150 };
    const errors = validateTaskDraft(draft, members);
    expect(errors.progress).toBeDefined();
  });

  it("negative estimateHours returns error", () => {
    const draft: Task = { ...validTask, estimateHours: -5 };
    const errors = validateTaskDraft(draft, members);
    expect(errors.estimateHours).toBeDefined();
  });
});

describe("normalizeTaskDraft", () => {
  it("trims and filters empty tags from string/array input", () => {
    const draft: Task = {
      ...validTask,
      tags: ["  hello ", "", " world  ", "  ", "tag"],
    };
    const result = normalizeTaskDraft(draft);
    expect(result.tags).toEqual(["hello", "world", "tag"]);
  });
});
