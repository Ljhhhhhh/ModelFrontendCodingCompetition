import { describe, it, expect } from "vitest";
import { appReducer, createInitialState } from "../reducer";
import { normalizeTaskDraft } from "../validation";

describe("form", () => {
  const initialState = createInitialState();

  it("should generate draftTask when selecting task", () => {
    const state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    expect(state.form.draftTask).not.toBeNull();
    expect(state.form.originalTaskId).toBe("t1");
  });

  it("should not modify actual tasks when editing draftTask", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Changed Title" } });
    const actualTask = state.tasks.find(t => t.id === "t1");
    expect(actualTask?.title).toBe("Define launch success metrics");
  });

  it("should return field error when title is empty", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "" } });
    state = appReducer(state, { type: "touchDraftField", payload: { field: "title" } });
    const errors = state.form.touchedFields;
    expect(errors.title).toBe(true);
  });

  it("should return field error when progress exceeds 100", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "progress", value: 101 } });
    state = appReducer(state, { type: "touchDraftField", payload: { field: "progress" } });
    expect(state.form.touchedFields.progress).toBe(true);
  });

  it("should return field error when estimateHours is negative", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "estimateHours", value: -5 } });
    state = appReducer(state, { type: "touchDraftField", payload: { field: "estimateHours" } });
    expect(state.form.touchedFields.estimateHours).toBe(true);
  });

  it("should trim and filter tags via normalizeTaskDraft", () => {
    const task = { id: "t1", title: "Test", description: "", status: "Todo" as const, priority: "Medium" as const, assigneeId: "m1", tags: ["  tag1  ", "", "tag2", ""], dueDate: "2026-01-20", estimateHours: 10, progress: 0, riskLevel: "Normal" as const, createdAt: "", updatedAt: "" };
    const normalized = normalizeTaskDraft(task);
    expect(normalized.tags).toEqual(["tag1", "tag2"]);
  });

  it("should set isDirty to true when editing draft", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Changed" } });
    expect(state.form.isDirty).toBe(true);
  });

  it("should restore original task after cancelDraft", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Changed Title" } });
    state = appReducer(state, { type: "cancelDraft" });
    expect(state.form.draftTask?.title).toBe("Define launch success metrics");
    expect(state.form.isDirty).toBe(false);
  });

  it("should update actual task after submitDraftSuccess", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Updated Title" } });
    const updatedTask = { ...state.form.draftTask!, title: "Updated Title" };
    state = appReducer(state, { type: "submitDraftSuccess", payload: updatedTask });
    const actualTask = state.tasks.find(t => t.id === "t1");
    expect(actualTask?.title).toBe("Updated Title");
  });

  it("should clear dirty after submitDraftSuccess", () => {
    let state = appReducer(initialState, { type: "selectTask", payload: { id: "t1" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Updated Title" } });
    const updatedTask = { ...state.form.draftTask!, title: "Updated Title" };
    state = appReducer(state, { type: "submitDraftSuccess", payload: updatedTask });
    expect(state.form.isDirty).toBe(false);
  });
});