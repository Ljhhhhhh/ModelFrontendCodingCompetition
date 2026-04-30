import { beforeEach, describe, expect, it } from "vitest";
import { createDefaultWorkspace } from "../data";
import { loadState, saveState, STORAGE_KEY } from "../storage";

describe("storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns null for damaged JSON", () => {
    window.localStorage.setItem(STORAGE_KEY, "{");
    expect(loadState()).toBeNull();
  });

  it("returns null for invalid schema", () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, theme: "light", logs: [] }));
    expect(loadState()).toBeNull();
  });

  it("returns null when no stored state exists", () => {
    expect(loadState()).toBeNull();
  });

  it("saves and restores task count", () => {
    saveState(createDefaultWorkspace("light"));
    expect(loadState()?.tasks).toHaveLength(10);
  });

  it("saves and restores theme", () => {
    saveState(createDefaultWorkspace("dark"));
    expect(loadState()?.theme).toBe("dark");
  });

  it("uses Light as default fallback theme outside storage", () => {
    expect(createDefaultWorkspace().theme).toBe("light");
  });
});
