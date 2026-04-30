import { describe, it, expect } from "vitest";
import { appReducer, initialState } from "../reducer";
import { initialTasks, initialLogs } from "../data";
import { WorkspacePayload } from "../types";
import { validateTaskDraft, normalizeTaskDraft } from "../validation";

const defaultPayload: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: initialLogs,
  theme: "light",
};

describe("form", () => {
  it("selectTask creates draftTask", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    expect(state.form.draftTask).not.toBeNull();
    expect(state.form.draftTask!.id).toBe("t2");
  });

  it("editing draftTask does not modify tasks immediately", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const originalTitle = state.form.draftTask!.title;
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Changed" } });
    expect(state.tasks.find((t) => t.id === "t2")!.title).toBe(originalTitle);
  });

  it("empty title returns field error", () => {
    const draft = { ...initialTasks[0], title: "" };
    const errors = validateTaskDraft(draft, []);
    expect(errors.title).toBeDefined();
  });

  it("progress over 100 returns field error", () => {
    const draft = { ...initialTasks[0], progress: 101 };
    const errors = validateTaskDraft(draft, []);
    expect(errors.progress).toBeDefined();
  });

  it("negative estimateHours returns field error", () => {
    const draft = { ...initialTasks[0], estimateHours: -1 };
    const errors = validateTaskDraft(draft, []);
    expect(errors.estimateHours).toBeDefined();
  });

  it("tags string or array can be trimmed and filtered", () => {
    const draft = { ...initialTasks[0], tags: ["  a  ", "", "b"] };
    const normalized = normalizeTaskDraft(draft);
    expect(normalized.tags).toEqual(["a", "b"]);
  });

  it("isDirty is true after edit", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Changed" } });
    expect(state.form.isDirty).toBe(true);
  });

  it("cancelDraft restores original task data", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const originalTitle = state.form.draftTask!.title;
    state = appReducer(state, { type: "editDraftField", payload: { field: "title", value: "Changed" } });
    state = appReducer(state, { type: "cancelDraft" });
    expect(state.form.draftTask!.title).toBe(originalTitle);
  });

  it("submitDraftSuccess updates tasks", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const updated = { ...state.form.draftTask!, title: "Updated Title" };
    state = appReducer(state, { type: "submitDraftSuccess", payload: updated });
    expect(state.tasks.find((t) => t.id === "t2")!.title).toBe("Updated Title");
  });

  it("submitDraftSuccess clears dirty state", () => {
    let state = appReducer(initialState, { type: "loadSuccess", payload: defaultPayload });
    state = appReducer(state, { type: "selectTask", payload: { id: "t2" } });
    const updated = { ...state.form.draftTask!, title: "Updated Title" };
    state = appReducer(state, { type: "submitDraftSuccess", payload: updated });
    expect(state.form.isDirty).toBe(false);
  });
});
