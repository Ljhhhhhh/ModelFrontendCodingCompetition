import { describe, it, expect } from "vitest";
import { appReducer, initialState } from "../reducer";
import { AppState, Task, TaskFormField } from "../types";
import { initialTasks, members } from "../data";

function makeState(overrides: Partial<AppState> = {}): AppState {
  return { ...initialState, ...overrides };
}

describe("form handling", () => {
  it("selecting a task creates draftTask", () => {
    const state = makeState();
    const newState = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    expect(newState.form.draftTask).not.toBeNull();
    expect(newState.form.draftTask?.id).toBe("t1");
  });

  it("editing draftTask does not modify formal task list", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "title", value: "Modified title" },
    });
    const originalTask = edited.tasks.find((t) => t.id === "t1");
    expect(originalTask?.title).toBe("Define launch success metrics");
    expect(edited.form.draftTask?.title).toBe("Modified title");
  });

  it("returns field error when title is empty", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "title", value: "" },
    });
    const validated = appReducer(edited, { type: "validateDraft" });
    expect(validated.form.fieldErrors.title).toBeTruthy();
  });

  it("returns field error when progress exceeds 100", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "progress", value: 150 },
    });
    const validated = appReducer(edited, { type: "validateDraft" });
    expect(validated.form.fieldErrors.progress).toBeTruthy();
  });

  it("returns field error when estimateHours is negative", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "estimateHours", value: -5 },
    });
    const validated = appReducer(edited, { type: "validateDraft" });
    expect(validated.form.fieldErrors.estimateHours).toBeTruthy();
  });

  it("tags string or array can be trimmed and filtered", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "tags", value: "  a  ,  , b ,  " },
    });
    expect(edited.form.draftTask?.tags).toEqual(["a", "b"]);
  });

  it("isDirty is true when there are unsaved changes", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "title", value: "Modified" },
    });
    expect(edited.form.isDirty).toBe(true);
  });

  it("cancelDraft restores original task data", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "title", value: "Modified" },
    });
    const cancelled = appReducer(edited, { type: "cancelDraft" });
    expect(cancelled.form.draftTask?.title).toBe("Define launch success metrics");
  });

  it("submitDraftSuccess updates formal task", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "title", value: "Updated title" },
    });
    const updatedTask: Task = {
      ...edited.form.draftTask!,
      title: "Updated title",
      updatedAt: new Date().toISOString(),
    };
    const submitted = appReducer(edited, { type: "submitDraftSuccess", payload: updatedTask });
    const formalTask = submitted.tasks.find((t) => t.id === "t1");
    expect(formalTask?.title).toBe("Updated title");
  });

  it("submitDraftSuccess clears dirty state", () => {
    const state = makeState();
    const selected = appReducer(state, { type: "selectTask", payload: { id: "t1" } });
    const edited = appReducer(selected, {
      type: "editDraftField",
      payload: { field: "title", value: "Updated title" },
    });
    const updatedTask: Task = {
      ...edited.form.draftTask!,
      title: "Updated title",
      updatedAt: new Date().toISOString(),
    };
    const submitted = appReducer(edited, { type: "submitDraftSuccess", payload: updatedTask });
    expect(submitted.form.isDirty).toBe(false);
  });
});
