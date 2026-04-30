import { describe, it, expect } from "vitest";
import { getFilteredTasks, getSortedTasks, getDashboardStats, getHealthSceneData } from "../selectors";
import { initialTasks } from "../data";
import { Filters } from "../types";

describe("selectors", () => {
  describe("getFilteredTasks", () => {
    it("should return all 10 tasks with empty filters", () => {
      const filters: Filters = {
        query: "",
        status: "all",
        priority: "all",
        assigneeId: "all",
        riskLevel: "all",
        tag: "all"
      };
      const result = getFilteredTasks(initialTasks, filters);
      expect(result).toHaveLength(10);
    });

    it('should search "prompt" and return only t2', () => {
      const filters: Filters = {
        query: "prompt",
        status: "all",
        priority: "all",
        assigneeId: "all",
        riskLevel: "all",
        tag: "all"
      };
      const result = getFilteredTasks(initialTasks, filters);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t2");
    });

    it('should filter riskLevel = "Blocked" and return only t6', () => {
      const filters: Filters = {
        query: "",
        status: "all",
        priority: "all",
        assigneeId: "all",
        riskLevel: "Blocked",
        tag: "all"
      };
      const result = getFilteredTasks(initialTasks, filters);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t6");
    });
  });

  describe("getSortedTasks", () => {
    it('should sort by priorityDesc with Urgent before High', () => {
      const result = getSortedTasks(initialTasks, "priorityDesc");
      const urgentIndex = result.findIndex(t => t.priority === "Urgent");
      const highIndex = result.findIndex(t => t.priority === "High");
      expect(urgentIndex).toBeLessThan(highIndex);
    });
  });

  describe("getDashboardStats", () => {
    it("should return totalTasks = 10", () => {
      const stats = getDashboardStats(initialTasks);
      expect(stats.totalTasks).toBe(10);
    });

    it("should return doneTasks = 2", () => {
      const stats = getDashboardStats(initialTasks);
      expect(stats.doneTasks).toBe(2);
    });

    it("should return urgentTasks = 2", () => {
      const stats = getDashboardStats(initialTasks);
      expect(stats.urgentTasks).toBe(2);
    });

    it("should return riskTasks = 3", () => {
      const stats = getDashboardStats(initialTasks);
      expect(stats.riskTasks).toBe(3);
    });

    it("should return averageProgress = 49", () => {
      const stats = getDashboardStats(initialTasks);
      expect(stats.averageProgress).toBe(49);
    });

    it("should return dueSoonTasks = 6", () => {
      const stats = getDashboardStats(initialTasks);
      expect(stats.dueSoonTasks).toBe(6);
    });

    it("should return healthScore = 31", () => {
      const stats = getDashboardStats(initialTasks);
      expect(stats.healthScore).toBe(31);
    });

    it("should handle empty tasks", () => {
      const stats = getDashboardStats([]);
      expect(stats.totalTasks).toBe(0);
      expect(stats.healthScore).toBe(0);
    });
  });

  describe("getHealthSceneData", () => {
    it("should return nodeCount = 10 for initial data", () => {
      const data = getHealthSceneData(initialTasks);
      expect(data.nodeCount).toBe(10);
    });

    it("should return coreScale around 1.11 for initial data", () => {
      const data = getHealthSceneData(initialTasks);
      expect(data.coreScale).toBeCloseTo(1.11, 1);
    });

    it("should return motionIntensity around 0.81 for initial data", () => {
      const data = getHealthSceneData(initialTasks);
      expect(data.motionIntensity).toBeCloseTo(0.81, 1);
    });

    it("should return nodeCount at least 3 for empty tasks", () => {
      const data = getHealthSceneData([]);
      expect(data.nodeCount).toBeGreaterThanOrEqual(3);
    });

    it("should not exceed 24 nodes even with many tasks", () => {
      const manyTasks = Array.from({ length: 100 }, (_, i) => ({
        ...initialTasks[0],
        id: `t${i}`
      }));
      const data = getHealthSceneData(manyTasks);
      expect(data.nodeCount).toBeLessThanOrEqual(24);
    });
  });
});