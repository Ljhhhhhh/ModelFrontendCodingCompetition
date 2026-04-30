import { describe, it, expect } from "vitest";
import {
  getFilteredTasks,
  getSortedTasks,
  getDashboardStats,
  getHealthSceneData,
} from "../selectors";
import { initialTasks } from "../data";
import type { Filters } from "../types";

const emptyFilters: Filters = {
  query: "",
  status: "all",
  priority: "all",
  assigneeId: "all",
  riskLevel: "all",
  tag: "all",
};

describe("getFilteredTasks", () => {
  it("returns all 10 tasks with empty filters", () => {
    const result = getFilteredTasks(initialTasks, emptyFilters);
    expect(result).toHaveLength(10);
  });

  it('searching "prompt" returns only t2', () => {
    const result = getFilteredTasks(initialTasks, { ...emptyFilters, query: "prompt" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it('filtering riskLevel "Blocked" returns only t6', () => {
    const result = getFilteredTasks(initialTasks, { ...emptyFilters, riskLevel: "Blocked" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t6");
  });
});

describe("getSortedTasks", () => {
  it("priorityDesc puts Urgent before High", () => {
    const sorted = getSortedTasks(initialTasks, "priorityDesc");
    const urgentIndex = sorted.findIndex((t) => t.priority === "Urgent");
    const highIndex = sorted.findIndex((t) => t.priority === "High");
    expect(urgentIndex).toBeLessThan(highIndex);
  });
});

describe("getDashboardStats", () => {
  it("initial totalTasks is 10", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.totalTasks).toBe(10);
  });

  it("initial doneTasks is 2", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.doneTasks).toBe(2);
  });

  it("initial urgentTasks is 2", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.urgentTasks).toBe(2);
  });

  it("initial riskTasks is 3", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.riskTasks).toBe(3);
  });

  it("initial averageProgress is 49", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.averageProgress).toBe(49);
  });

  it("initial dueSoonTasks is 6", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.dueSoonTasks).toBe(6);
  });

  it("initial healthScore is 31", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.healthScore).toBe(31);
  });
});

describe("getHealthSceneData", () => {
  it("initial nodeCount is 10", () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.nodeCount).toBe(10);
  });

  it("initial coreScale is approximately 1.11", () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.coreScale).toBeCloseTo(1.11, 1);
  });

  it("initial motionIntensity is approximately 0.81", () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.motionIntensity).toBeCloseTo(0.81, 1);
  });

  it("empty tasks data gives nodeCount of at least 3", () => {
    const data = getHealthSceneData([]);
    expect(data.nodeCount).toBeGreaterThanOrEqual(3);
  });

  it("task count over 24 caps nodeCount at 24", () => {
    const manyTasks = Array.from({ length: 30 }, (_, i) => ({
      ...initialTasks[0],
      id: `tx${i}`,
    }));
    const data = getHealthSceneData(manyTasks);
    expect(data.nodeCount).toBeLessThanOrEqual(24);
  });
});
