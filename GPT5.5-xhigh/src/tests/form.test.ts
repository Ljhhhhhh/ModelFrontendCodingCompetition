import { describe, expect, it } from "vitest";
import { members } from "../data";
import { createInitialState, reducer } from "../reducer";
import { validateTaskDraft } from "../validation";

describe("form reducer flow", () => {
  it("creates a draft when selecting a task", () => {
    const state = reducer(createInitialState(), { type: "selectTask", payload: { id: "t2" } });
    expect(state.form.draftTask?.id).toBe("t2");
  });

  it("edits draft without immediately changing formal task data", () => {
    let state = reducer(createInitialState(), { type: "selectTask", payload: { id: "t2" } });
    state = reducer(state, { type: "editDraftField", payload: { field: "title", value: "Changed draft" } });
    expect(state.form.draftTask?.title).toBe("Changed draft");
    expect(state.tasks.find((task) => task.id === "t2")?.title).toBe("Prototype AI prompt workspace");
  });

  it("returns field errors for invalid title, progress, and estimate", () => {
    const task = createInitialState().tasks[0];
    expect(validateTaskDraft({ ...task, title: "" }, members).title).toBeTruthy();
    expect(validateTaskDraft({ ...task, progress: 120 }, members).progress).toBeTruthy();
    expect(validateTaskDraft({ ...task, estimateHours: -2 }, members).estimateHours).toBeTruthy();
  });

  it("trims string tags and array tags when editing draft", () => {
    let state = reducer(createInitialState(), { type: "selectTask", payload: { id: "t2" } });
    state = reducer(state, { type: "editDraftField", payload: { field: "tags", value: " ai, , ux " } });
    expect(state.form.draftTask?.tags).toEqual(["ai", "ux"]);
    state = reducer(state, { type: "editDraftField", payload: { field: "tags", value: [" data ", "", " validation "] } });
    expect(state.form.draftTask?.tags).toEqual(["data", "validation"]);
  });

  it("tracks dirty state and cancel restores original data", () => {
    let state = reducer(createInitialState(), { type: "selectTask", payload: { id: "t2" } });
    state = reducer(state, { type: "editDraftField", payload: { field: "title", value: "Dirty title" } });
    expect(state.form.isDirty).toBe(true);
    state = reducer(state, { type: "cancelDraft" });
    expect(state.form.draftTask?.title).toBe("Prototype AI prompt workspace");
    expect(state.form.isDirty).toBe(false);
  });

  it("submitDraftSuccess updates formal task data and clears dirty state", () => {
    let state = reducer(createInitialState(), { type: "selectTask", payload: { id: "t2" } });
    state = reducer(state, { type: "editDraftField", payload: { field: "title", value: "Saved title" } });
    const draft = state.form.draftTask;
    if (!draft) {
      throw new Error("Expected draft");
    }
    state = reducer(state, {
      type: "submitDraftSuccess",
      payload: { ...draft, updatedAt: "2026-01-15T10:00:00.000Z" }
    });
    expect(state.tasks.find((task) => task.id === "t2")?.title).toBe("Saved title");
    expect(state.form.isDirty).toBe(false);
  });
});
