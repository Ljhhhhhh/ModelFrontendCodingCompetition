import { describe, expect, it } from "vitest";
import { initialTasks } from "../data";
import type { Filters, Task } from "../types";
import {
  getDashboardStats,
  getFilteredTasks,
  getHealthSceneData,
  getSortedTasks
} from "../selectors";

const baseFilters: Filters = {
  query: "",
  status: "all",
  priority: "all",
  assigneeId: "all",
  riskLevel: "all",
  tag: "all"
};

describe("selectors", () => {
  it("calculates initial dashboard stats", () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.totalTasks).toBe(10);
    expect(stats.doneTasks).toBe(2);
    expect(stats.urgentTasks).toBe(2);
    expect(stats.riskTasks).toBe(3);
    expect(stats.averageProgress).toBe(49);
    expect(stats.dueSoonTasks).toBe(6);
    expect(stats.healthScore).toBe(31);
  });

  it("searches title and description case-insensitively", () => {
    const result = getFilteredTasks(initialTasks, { ...baseFilters, query: "prompt" });
    expect(result.map((task) => task.id)).toEqual(["t2"]);
  });

  it("filters by blocked risk", () => {
    const result = getFilteredTasks(initialTasks, { ...baseFilters, riskLevel: "Blocked" });
    expect(result.map((task) => task.id)).toEqual(["t6"]);
  });

  it("sorts urgent priorities before high priorities", () => {
    const result = getSortedTasks(initialTasks, "priorityDesc");
    expect(result[0].priority).toBe("Urgent");
    expect(result.findIndex((task) => task.priority === "Urgent")).toBeLessThan(result.findIndex((task) => task.priority === "High"));
  });

  it("calculates initial health scene data", () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.nodeCount).toBe(10);
    expect(data.coreScale).toBeCloseTo(1.11);
    expect(data.motionIntensity).toBeCloseTo(0.81);
  });

  it("keeps empty health scene node count at least 3", () => {
    expect(getHealthSceneData([]).nodeCount).toBe(3);
  });

  it("caps health scene node count at 24", () => {
    const manyTasks: Task[] = Array.from({ length: 30 }, (_, index) => ({
      ...initialTasks[0],
      id: `x${index}`,
      title: `Task ${index}`,
      status: "Todo"
    }));
    expect(getHealthSceneData(manyTasks).nodeCount).toBe(24);
  });
});
