import { describe, expect, it } from "vitest";
import { buildInitialState, reducer } from "../reducer";
import { normalizeTaskDraft, validateTaskDraft } from "../validation";
import { members } from "../data";
describe("form workflow", () => {
    it("selecting a task creates a draftTask copy", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        expect(state.form.draftTask).not.toBeNull();
        expect(state.form.draftTask?.id).toBe("t2");
        expect(state.form.originalTaskId).toBe("t2");
        expect(state.form.isDirty).toBe(false);
    });
    it("editing a draft does not mutate the original task list", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "title", value: "Edited title" }
        });
        const original = state.tasks.find((t) => t.id === "t2");
        expect(original?.title).toBe("Prototype AI prompt workspace");
        expect(state.form.draftTask?.title).toBe("Edited title");
        expect(state.form.isDirty).toBe(true);
    });
    it("validate flags an empty title via fieldErrors", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "title", value: "" }
        });
        state = reducer(state, { type: "validateDraft" });
        expect(state.form.fieldErrors.title).toBeTruthy();
    });
    it("validate flags progress over 100", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "progress", value: 200 }
        });
        state = reducer(state, { type: "validateDraft" });
        expect(state.form.fieldErrors.progress).toBeTruthy();
    });
    it("validate flags negative estimateHours", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "estimateHours", value: -1 }
        });
        state = reducer(state, { type: "validateDraft" });
        expect(state.form.fieldErrors.estimateHours).toBeTruthy();
    });
    it("comma-separated tag string becomes a trimmed string array on the draft", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "tags", value: "  alpha , beta  , , gamma" }
        });
        expect(state.form.draftTask?.tags).toEqual(["alpha", "beta", "gamma"]);
    });
    it("isDirty is true after any edit", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        expect(state.form.isDirty).toBe(false);
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "description", value: "new description" }
        });
        expect(state.form.isDirty).toBe(true);
    });
    it("cancelDraft restores the draft to the original task", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "title", value: "changed" }
        });
        expect(state.form.isDirty).toBe(true);
        state = reducer(state, { type: "cancelDraft" });
        expect(state.form.isDirty).toBe(false);
        expect(state.form.draftTask?.title).toBe("Prototype AI prompt workspace");
    });
    it("submitDraftSuccess persists changes to the official task list", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "title", value: "  Final title  " }
        });
        const errors = validateTaskDraft(state.form.draftTask, members);
        expect(Object.keys(errors).length).toBe(0);
        const normalized = normalizeTaskDraft(state.form.draftTask);
        state = reducer(state, { type: "submitDraftSuccess", payload: normalized });
        const updated = state.tasks.find((t) => t.id === "t2");
        expect(updated?.title).toBe("Final title");
    });
    it("submitDraftSuccess clears dirty + isSubmitting flags", () => {
        let state = buildInitialState();
        state = reducer(state, { type: "selectTask", payload: { id: "t2" } });
        state = reducer(state, {
            type: "editDraftField",
            payload: { field: "title", value: "Another" }
        });
        state = reducer(state, { type: "submitDraftStart" });
        expect(state.form.isSubmitting).toBe(true);
        const normalized = normalizeTaskDraft(state.form.draftTask);
        state = reducer(state, { type: "submitDraftSuccess", payload: normalized });
        expect(state.form.isDirty).toBe(false);
        expect(state.form.isSubmitting).toBe(false);
    });
});
