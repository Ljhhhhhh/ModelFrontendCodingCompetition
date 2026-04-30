import { describe, it, expect, beforeEach } from "vitest";
import { saveState, loadState, clearState, STORAGE_KEY } from "../storage";
import { DEFAULT_WORKSPACE_PAYLOAD } from "../data";

describe("storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loadState returns null when nothing stored", () => {
    expect(loadState()).toBeNull();
  });

  it("loadState returns null for corrupted JSON", () => {
    localStorage.setItem(STORAGE_KEY, "not valid json {{{");
    expect(loadState()).toBeNull();
  });

  it("loadState returns null for invalid schema (missing tasks)", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, theme: "light" })
    );
    expect(loadState()).toBeNull();
  });

  it("loadState returns null for invalid schema (wrong version)", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 2, tasks: [], logs: [], theme: "light" })
    );
    expect(loadState()).toBeNull();
  });

  it("loadState returns null for invalid schema (wrong theme)", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, tasks: [], logs: [], theme: "blue" })
    );
    expect(loadState()).toBeNull();
  });

  it("saveState then loadState restores task count", () => {
    saveState(DEFAULT_WORKSPACE_PAYLOAD);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.tasks).toHaveLength(10);
  });

  it("saveState then loadState restores theme", () => {
    saveState({ ...DEFAULT_WORKSPACE_PAYLOAD, theme: "dark" });
    const loaded = loadState();
    expect(loaded!.theme).toBe("dark");
  });

  it("default workspace payload has light theme", () => {
    expect(DEFAULT_WORKSPACE_PAYLOAD.theme).toBe("light");
  });

  it("clearState removes data", () => {
    saveState(DEFAULT_WORKSPACE_PAYLOAD);
    expect(loadState()).not.toBeNull();
    clearState();
    expect(loadState()).toBeNull();
  });

  it("loadState does not throw on corrupt localStorage", () => {
    localStorage.setItem(STORAGE_KEY, "{broken");
    expect(() => loadState()).not.toThrow();
    expect(loadState()).toBeNull();
  });
});
