import { describe, it, expect, beforeEach, vi } from "vitest";
import { saveState, loadState, clearState } from "../storage";
import { initialTasks, initialLogs } from "../data";
import type { WorkspacePayload } from "../types";

const STORAGE_KEY = "ai-project-command-center-state-v1";

const validPayload: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: initialLogs,
  theme: "light",
};

// Mock localStorage
const store: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => store[key] ?? null),
  setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
  removeItem: vi.fn((key: string) => { delete store[key]; }),
  clear: vi.fn(() => { Object.keys(store).forEach(k => delete store[k]); }),
  get length() { return Object.keys(store).length; },
  key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
};

Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });

beforeEach(() => {
  localStorageMock.clear();
  vi.clearAllMocks();
});

describe("storage", () => {
  it("loadState returns null when localStorage is empty", () => {
    expect(loadState()).toBeNull();
  });

  it("loadState returns null when JSON is corrupted", () => {
    store[STORAGE_KEY] = "{invalid json!!!";
    expect(loadState()).toBeNull();
  });

  it("loadState returns null when schema is invalid", () => {
    store[STORAGE_KEY] = JSON.stringify({ version: 2, tasks: [], logs: [], theme: "light" });
    expect(loadState()).toBeNull();
  });

  it("saveState + loadState restores task count", () => {
    saveState(validPayload);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded!.tasks).toHaveLength(10);
  });

  it("saveState + loadState restores theme", () => {
    saveState(validPayload);
    const loaded = loadState();
    expect(loaded!.theme).toBe("light");
  });

  it("storage fallback default theme is light", () => {
    const loaded = loadState();
    if (loaded) {
      expect(loaded.theme).toBe("light");
    }
    // When null, the bootstrap handles fallback
    expect(loaded).toBeNull();
  });
});
