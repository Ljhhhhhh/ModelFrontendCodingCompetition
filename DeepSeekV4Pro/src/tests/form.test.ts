import { describe, it, expect } from "vitest";
import { reducer, createInitialState, initialFormState } from "../reducer";
import { validateTaskDraft, normalizeTaskDraft } from "../validation";
import { members, initialTasks } from "../data";
import type { Task, AppState } from "../types";

function selectTask(state: AppState, id: string): AppState {
  return reducer(state, { type: "selectTask", payload: { id } });
}

describe("form", () => {
  it("selecting a task creates a draftTask copy", () => {
    const state = createInitialState();
    const next = selectTask(state, "t1");
    expect(next.form.draftTask).not.toBeNull();
    expect(next.form.draftTask!.id).toBe("t1");
    expect(next.form.draftTask!.title).toBe("Define launch success metrics");
    // Draft should be a copy, not the same reference
    expect(next.form.draftTask).not.toBe(state.tasks[0]);
  });

  it("editing draftTask does not modify the formal task list", () => {
    let state = createInitialState();
    state = selectTask(state, "t1");
    const originalTitle = state.tasks.find((t) => t.id === "t1")!.title;
    state = reducer(state, {
      type: "editDraftField",
      payload: { field: "title", value: "Changed title" },
    });
    // Formal task list unchanged
    expect(state.tasks.find((t) => t.id === "t1")!.title).toBe(originalTitle);
    // Draft changed
    expect(state.form.draftTask!.title).toBe("Changed title");
  });

  it("title empty returns field error", () => {
    const draft: Task = { ...initialTasks[0], title: "" };
    const errors = validateTaskDraft(draft, members);
    expect(errors.title).toBeDefined();
  });

  it("progress over 100 returns field error", () => {
    const draft: Task = { ...initialTasks[0], progress: 999 };
    const errors = validateTaskDraft(draft, members);
    expect(errors.progress).toBeDefined();
  });

  it("estimateHours negative returns field error", () => {
    const draft: Task = { ...initialTasks[0], estimateHours: -5 };
    const errors = validateTaskDraft(draft, members);
    expect(errors.estimateHours).toBeDefined();
  });

  it("tags string is trimmed and empty tags filtered", () => {
    const draft: Task = {
      ...initialTasks[0],
      tags: ["  hello  ", "  ", "world"],
    };
    const normalized = normalizeTaskDraft(draft);
    expect(normalized.tags).toEqual(["hello", "world"]);
  });

  it("isDirty is true after editing draft", () => {
    let state = createInitialState();
    state = selectTask(state, "t1");
    state = reducer(state, {
      type: "editDraftField",
      payload: { field: "title", value: "New" },
    });
    expect(state.form.isDirty).toBe(true);
  });

  it("cancelDraft restores original task data", () => {
    let state = createInitialState();
    state = selectTask(state, "t1");
    const originalTitle = state.tasks.find((t) => t.id === "t1")!.title;
    state = reducer(state, {
      type: "editDraftField",
      payload: { field: "title", value: "Modified" },
    });
    state = reducer(state, { type: "cancelDraft" });
    expect(state.form.draftTask!.title).toBe(originalTitle);
    expect(state.form.isDirty).toBe(false);
  });

  it("submitDraftSuccess updates formal task list", () => {
    let state = createInitialState();
    state = selectTask(state, "t1");
    state = reducer(state, {
      type: "editDraftField",
      payload: { field: "title", value: "Updated Title" },
    });
    const updatedTask: Task = {
      ...state.form.draftTask!,
      title: "Updated Title",
      updatedAt: new Date().toISOString(),
    };
    state = reducer(state, {
      type: "submitDraftSuccess",
      payload: updatedTask,
    });
    expect(state.tasks.find((t) => t.id === "t1")!.title).toBe("Updated Title");
  });

  it("submitDraftSuccess clears dirty state", () => {
    let state = createInitialState();
    state = selectTask(state, "t1");
    state = reducer(state, {
      type: "editDraftField",
      payload: { field: "title", value: "Updated" },
    });
    const updatedTask: Task = {
      ...state.form.draftTask!,
      title: "Updated",
      updatedAt: new Date().toISOString(),
    };
    state = reducer(state, {
      type: "submitDraftSuccess",
      payload: updatedTask,
    });
    expect(state.form.isDirty).toBe(false);
  });
});
