import { describe, it, expect } from "vitest";
import {
  getFilteredTasks,
  getSortedTasks,
  getDashboardStats,
  getChartData,
  getHealthSceneData,
} from "../selectors";
import { initialTasks, members } from "../data";
import { Filters, SortKey, Task } from "../types";

describe("getDashboardStats", () => {
  it("returns totalTasks as 10 for initial data", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.totalTasks).toBe(10);
  });

  it("returns doneTasks as 2 for initial data", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.doneTasks).toBe(2);
  });

  it("returns urgentTasks as 2 for initial data", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.urgentTasks).toBe(2);
  });

  it("returns riskTasks as 3 for initial data", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.riskTasks).toBe(3);
  });

  it("returns averageProgress as 49 for initial data", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.averageProgress).toBe(49);
  });

  it("returns dueSoonTasks as 6 for initial data", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.dueSoonTasks).toBe(6);
  });

  it("returns healthScore as 31 for initial data", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.healthScore).toBe(31);
  });
});

describe("getFilteredTasks", () => {
  it('searching "prompt" returns only t2', () => {
    const filters: Filters = { query: "prompt", status: "all", priority: "all", assigneeId: "all", riskLevel: "all", tag: "all" };
    const result = getFilteredTasks(initialTasks, filters);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it('filtering riskLevel "Blocked" returns only t6', () => {
    const filters: Filters = { query: "", status: "all", priority: "all", assigneeId: "all", riskLevel: "Blocked", tag: "all" };
    const result = getFilteredTasks(initialTasks, filters);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t6");
  });

  it("returns all tasks when no filters applied", () => {
    const filters: Filters = { query: "", status: "all", priority: "all", assigneeId: "all", riskLevel: "all", tag: "all" };
    const result = getFilteredTasks(initialTasks, filters);
    expect(result).toHaveLength(10);
  });
});

describe("getSortedTasks", () => {
  it("sorts by priorityDesc with Urgent before High", () => {
    const sortKey: SortKey = "priorityDesc";
    const result = getSortedTasks(initialTasks, sortKey);
    const urgentIdx = result.findIndex((t) => t.priority === "Urgent");
    const highIdx = result.findIndex((t) => t.priority === "High");
    expect(urgentIdx).toBeLessThan(highIdx);
  });

  it("sorts by progressDesc correctly", () => {
    const sortKey: SortKey = "progressDesc";
    const result = getSortedTasks(initialTasks, sortKey);
    expect(result[0].progress).toBeGreaterThanOrEqual(result[result.length - 1].progress);
  });
});

describe("getHealthSceneData", () => {
  it("returns nodeCount as 10 for initial data", () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.nodeCount).toBe(10);
  });

  it("returns coreScale approximately 1.11 for initial data", () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.coreScale).toBeCloseTo(1.11, 2);
  });

  it("returns motionIntensity approximately 0.81 for initial data", () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.motionIntensity).toBeCloseTo(0.81, 2);
  });

  it("returns nodeCount at least 3 for empty tasks", () => {
    const data = getHealthSceneData([]);
    expect(data.nodeCount).toBeGreaterThanOrEqual(3);
  });

  it("returns nodeCount at most 24 for many tasks", () => {
    const manyTasks: Task[] = Array.from({ length: 50 }, (_, i) => ({
      ...initialTasks[0],
      id: `t${i + 1}`,
    }));
    const data = getHealthSceneData(manyTasks);
    expect(data.nodeCount).toBeLessThanOrEqual(24);
  });
});

describe("getChartData", () => {
  it("returns correct status distribution", () => {
    const data = getChartData(initialTasks, members);
    expect(data.statusDistribution).toHaveLength(5);
    const done = data.statusDistribution.find((d) => d.name === "Done");
    expect(done?.value).toBe(2);
  });

  it("returns correct priority distribution", () => {
    const data = getChartData(initialTasks, members);
    expect(data.priorityDistribution).toHaveLength(4);
    const urgent = data.priorityDistribution.find((d) => d.name === "Urgent");
    expect(urgent?.value).toBe(2);
  });

  it("returns member workload for all members", () => {
    const data = getChartData(initialTasks, members);
    expect(data.memberWorkload).toHaveLength(4);
  });
});
