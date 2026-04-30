import { describe, it, expect } from "vitest";
import {
  getFilteredTasks,
  getSortedTasks,
  getDashboardStats,
  getChartData,
  getHealthSceneData,
} from "../selectors";
import { initialTasks, CURRENT_DATE } from "../data";
import type { Filters, SortKey, Task } from "../types";

const defaultFilters: Filters = {
  query: "",
  status: "all",
  priority: "all",
  assigneeId: "all",
  riskLevel: "all",
  tag: "all",
};

describe("selectors", () => {
  describe("getFilteredTasks", () => {
    it("initial data has 10 tasks", () => {
      const result = getFilteredTasks(initialTasks, defaultFilters);
      expect(result).toHaveLength(10);
    });

    it('searching "prompt" returns only t2', () => {
      const result = getFilteredTasks(initialTasks, {
        ...defaultFilters,
        query: "prompt",
      });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t2");
    });

    it('filtering riskLevel "Blocked" returns only t6', () => {
      const result = getFilteredTasks(initialTasks, {
        ...defaultFilters,
        riskLevel: "Blocked",
      });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t6");
    });

    it("filters by status Done", () => {
      const result = getFilteredTasks(initialTasks, {
        ...defaultFilters,
        status: "Done",
      });
      expect(result).toHaveLength(2);
      result.forEach((t) => expect(t.status).toBe("Done"));
    });

    it("combines multiple filters", () => {
      const result = getFilteredTasks(initialTasks, {
        ...defaultFilters,
        priority: "High",
        status: "In Progress",
      });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t6");
    });

    it("search is case insensitive", () => {
      const result = getFilteredTasks(initialTasks, {
        ...defaultFilters,
        query: "PROMPT",
      });
      expect(result).toHaveLength(1);
    });

    it("filters by tag", () => {
      const result = getFilteredTasks(initialTasks, {
        ...defaultFilters,
        tag: "ai",
      });
      expect(result).toHaveLength(2);
      expect(result.map((t) => t.id).sort()).toEqual(["t2", "t7"]);
    });

    it("filters by assignee", () => {
      const result = getFilteredTasks(initialTasks, {
        ...defaultFilters,
        assigneeId: "m3",
      });
      expect(result).toHaveLength(2);
    });
  });

  describe("getSortedTasks", () => {
    it("priorityDesc sorts Urgent before High", () => {
      const result = getSortedTasks(initialTasks, "priorityDesc");
      const firstUrgentIdx = result.findIndex((t) => t.priority === "Urgent");
      const firstHighIdx = result.findIndex((t) => t.priority === "High");
      expect(firstUrgentIdx).toBeLessThan(firstHighIdx);
    });

    it("riskDesc sorts Blocked before At Risk before Normal", () => {
      const result = getSortedTasks(initialTasks, "riskDesc");
      const blockedIdx = result.findIndex((t) => t.riskLevel === "Blocked");
      const atRiskIdx = result.findIndex((t) => t.riskLevel === "At Risk");
      const normalIdx = result.findIndex((t) => t.riskLevel === "Normal");
      expect(blockedIdx).toBeLessThan(atRiskIdx);
      expect(atRiskIdx).toBeLessThan(normalIdx);
    });

    it("progressDesc sorts by highest progress first", () => {
      const result = getSortedTasks(initialTasks, "progressDesc");
      expect(result[0].progress).toBe(100);
    });

    it("dueDateAsc sorts by earliest due date first", () => {
      const result = getSortedTasks(initialTasks, "dueDateAsc");
      const dates = result.map((t) => t.dueDate);
      const sorted = [...dates].sort();
      expect(dates).toEqual(sorted);
    });

    it("createdDesc sorts by newest first", () => {
      const result = getSortedTasks(initialTasks, "createdDesc");
      for (let i = 0; i < result.length - 1; i++) {
        expect(
          new Date(result[i].createdAt).getTime()
        ).toBeGreaterThanOrEqual(
          new Date(result[i + 1].createdAt).getTime()
        );
      }
    });
  });

  describe("getDashboardStats", () => {
    it("initial total tasks is 10", () => {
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

    it("empty tasks returns all zeros", () => {
      const stats = getDashboardStats([]);
      expect(stats.totalTasks).toBe(0);
      expect(stats.doneTasks).toBe(0);
      expect(stats.averageProgress).toBe(0);
      expect(stats.healthScore).toBe(0);
    });
  });

  describe("getHealthSceneData", () => {
    it("initial nodeCount is 10", () => {
      const stats = getDashboardStats(initialTasks);
      const scene = getHealthSceneData(initialTasks, stats);
      expect(scene.nodeCount).toBe(10);
    });

    it("initial coreScale is approximately 1.11", () => {
      const stats = getDashboardStats(initialTasks);
      const scene = getHealthSceneData(initialTasks, stats);
      expect(scene.coreScale).toBeCloseTo(1.11, 1);
    });

    it("initial motionIntensity is approximately 0.81", () => {
      const stats = getDashboardStats(initialTasks);
      const scene = getHealthSceneData(initialTasks, stats);
      expect(scene.motionIntensity).toBeCloseTo(0.81, 1);
    });

    it("empty tasks has nodeCount at least 3", () => {
      const stats = getDashboardStats([]);
      const scene = getHealthSceneData([], stats);
      expect(scene.nodeCount).toBeGreaterThanOrEqual(3);
    });

    it("more than 24 tasks caps nodeCount at 24", () => {
      const manyTasks: Task[] = Array.from({ length: 30 }, (_, i) => ({
        ...initialTasks[0],
        id: `t${i + 100}`,
      }));
      const stats = getDashboardStats(manyTasks);
      const scene = getHealthSceneData(manyTasks, stats);
      expect(scene.nodeCount).toBeLessThanOrEqual(24);
    });
  });

  describe("getChartData", () => {
    it("returns status distribution for all 5 statuses", () => {
      const data = getChartData(initialTasks);
      expect(data.statusDistribution).toHaveLength(5);
      const total = data.statusDistribution.reduce((s, i) => s + i.count, 0);
      expect(total).toBe(10);
    });

    it("returns priority distribution for all 4 priorities", () => {
      const data = getChartData(initialTasks);
      expect(data.priorityDistribution).toHaveLength(4);
    });

    it("returns member load for active members", () => {
      const data = getChartData(initialTasks);
      expect(data.memberLoad.length).toBeGreaterThan(0);
    });
  });
});
