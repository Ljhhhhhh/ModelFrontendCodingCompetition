import { describe, it, expect } from "vitest";
import { initialTasks } from "../data";
import {
  getFilteredTasks,
  getSortedTasks,
  getDashboardStats,
  getHealthSceneData,
} from "../selectors";
import { Filters, Task } from "../types";

const defaultFilters: Filters = {
  query: "",
  status: "all",
  priority: "all",
  assigneeId: "all",
  riskLevel: "all",
  tag: "all",
};

describe("selectors", () => {
  it("initial data total tasks is 10", () => {
    expect(initialTasks.length).toBe(10);
  });

  it("initial Done tasks is 2", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.doneTasks).toBe(2);
  });

  it("initial Urgent tasks is 2", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.urgentTasks).toBe(2);
  });

  it("initial risk tasks is 3", () => {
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

  it('search "prompt" only returns t2', () => {
    const filtered = getFilteredTasks(initialTasks, { ...defaultFilters, query: "prompt" });
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe("t2");
  });

  it('filter riskLevel = "Blocked" only returns t6', () => {
    const filtered = getFilteredTasks(initialTasks, { ...defaultFilters, riskLevel: "Blocked" });
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe("t6");
  });

  it("priorityDesc sort puts Urgent before High", () => {
    const sorted = getSortedTasks(initialTasks, "priorityDesc");
    const urgentIndex = sorted.findIndex((t) => t.priority === "Urgent");
    const highIndex = sorted.findIndex((t) => t.priority === "High");
    expect(urgentIndex).toBeLessThan(highIndex);
  });

  it("initial nodeCount is 10", () => {
    const health = getHealthSceneData(initialTasks);
    expect(health.nodeCount).toBe(10);
  });

  it("initial coreScale approximately equals 1.11", () => {
    const health = getHealthSceneData(initialTasks);
    expect(health.coreScale).toBeCloseTo(1.11, 2);
  });

  it("initial motionIntensity approximately equals 0.81", () => {
    const health = getHealthSceneData(initialTasks);
    expect(health.motionIntensity).toBeCloseTo(0.81, 2);
  });

  it("empty tasks nodeCount is at least 3", () => {
    const health = getHealthSceneData([]);
    expect(health.nodeCount).toBeGreaterThanOrEqual(3);
  });

  it("nodeCount does not exceed 24 when tasks exceed 24", () => {
    const manyTasks: Task[] = Array.from({ length: 30 }, (_, i) => ({
      ...(initialTasks[0]),
      id: `tx${i}`,
    }));
    const health = getHealthSceneData(manyTasks);
    expect(health.nodeCount).toBeLessThanOrEqual(24);
  });
});
