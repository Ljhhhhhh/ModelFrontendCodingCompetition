import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultWorkspace } from "../data";
import {
  fetchInitialWorkspace,
  importWorkspaceFromJson,
  MOCK_FLAGS,
  saveWorkspace
} from "../mockApi";

describe("mockApi", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    MOCK_FLAGS.failInitialLoad = false;
    MOCK_FLAGS.failImport = false;
    MOCK_FLAGS.failSave = false;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("fetchInitialWorkspace returns initial tasks and version", async () => {
    const promise = fetchInitialWorkspace();
    await vi.advanceTimersByTimeAsync(320);
    const workspace = await promise;
    expect(workspace.tasks).toHaveLength(10);
    expect(workspace.version).toBe(1);
  });

  it("saveWorkspace returns savedAt", async () => {
    const promise = saveWorkspace(createDefaultWorkspace("light"));
    await vi.advanceTimersByTimeAsync(240);
    await expect(promise).resolves.toMatchObject({ ok: true, savedAt: expect.any(String) });
  });

  it("importWorkspaceFromJson returns a usable workspace", async () => {
    const promise = importWorkspaceFromJson(createDefaultWorkspace("dark"));
    await vi.advanceTimersByTimeAsync(220);
    await expect(promise).resolves.toMatchObject({ theme: "dark", tasks: expect.any(Array) });
  });

  it("importWorkspaceFromJson rejects invalid input", async () => {
    const promise = importWorkspaceFromJson({ bad: true });
    const assertion = expect(promise).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(220);
    await assertion;
  });

  it("does not call real network fetch by default", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const promise = fetchInitialWorkspace();
    await vi.advanceTimersByTimeAsync(320);
    await promise;
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
