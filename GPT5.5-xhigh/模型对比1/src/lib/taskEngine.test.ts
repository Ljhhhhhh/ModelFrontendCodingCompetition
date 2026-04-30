import { describe, expect, it } from "vitest";
import {
  buildChartData,
  buildVisualizationData,
  calculateStats,
  createTask,
  deleteTask,
  filterTasks,
  loadFromStorage,
  parseImportedData,
  sortTasks,
  updateTask
} from "./taskEngine";
import { defaultData } from "../data/defaultData";
import type { StorageLike } from "../types";

const now = "2026-04-29T09:00:00.000Z";

describe("taskEngine", () => {
  it("creates a task with safe defaults and appends it to the list", () => {
    const result = createTask(defaultData.tasks, defaultData.members, now, {
      title: "Draft AI launch checklist"
    });

    expect(result.task.title).toBe("Draft AI launch checklist");
    expect(result.task.status).toBe("Todo");
    expect(result.task.progress).toBe(0);
    expect(result.task.assigneeId).toBe(defaultData.members[0].id);
    expect(result.tasks).toHaveLength(defaultData.tasks.length + 1);
  });

  it("updates a task and clamps invalid numeric values", () => {
    const target = defaultData.tasks[0];
    const result = updateTask(defaultData.tasks, target.id, {
      title: "  Updated workflow  ",
      progress: 135,
      estimateHours: -3
    }, now);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.task.title).toBe("Updated workflow");
    expect(result.task.progress).toBe(100);
    expect(result.task.estimateHours).toBe(0);
    expect(result.task.updatedAt).toBe(now);
  });

  it("rejects empty task titles during update", () => {
    const result = updateTask(defaultData.tasks, defaultData.tasks[0].id, {
      title: "   "
    }, now);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("标题");
  });

  it("deletes an existing task and reports missing tasks without mutation", () => {
    const target = defaultData.tasks[0];
    const deleted = deleteTask(defaultData.tasks, target.id);
    const missing = deleteTask(defaultData.tasks, "missing-task");

    expect(deleted.ok).toBe(true);
    if (deleted.ok) {
      expect(deleted.tasks).toHaveLength(defaultData.tasks.length - 1);
      expect(deleted.deletedTask.id).toBe(target.id);
    }
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.tasks).toHaveLength(defaultData.tasks.length);
    }
  });

  it("filters by keyword, status, assignee, tags, priority, and risk", () => {
    const filtered = filterTasks(defaultData.tasks, {
      keyword: "agent",
      statuses: ["In Progress"],
      priorities: ["High"],
      assigneeIds: ["member-1"],
      tags: ["automation"],
      risks: ["At Risk"]
    });

    expect(filtered.map((task) => task.id)).toEqual(["task-1"]);
  });

  it("sorts filtered tasks by priority and due date", () => {
    const prioritySorted = sortTasks(defaultData.tasks, {
      key: "priority",
      direction: "desc"
    });
    const dueDateSorted = sortTasks(defaultData.tasks, {
      key: "dueDate",
      direction: "asc"
    });

    expect(prioritySorted[0].priority).toBe("Urgent");
    expect(new Date(dueDateSorted[0].dueDate).getTime()).toBeLessThanOrEqual(
      new Date(dueDateSorted[1].dueDate).getTime()
    );
  });

  it("calculates live dashboard statistics from the current task set", () => {
    const stats = calculateStats(defaultData.tasks, "2026-04-29T00:00:00.000Z");

    expect(stats.totalTasks).toBe(defaultData.tasks.length);
    expect(stats.doneTasks).toBe(defaultData.tasks.filter((task) => task.status === "Done").length);
    expect(stats.averageProgress).toBeGreaterThan(0);
    expect(stats.healthScore).toBeGreaterThanOrEqual(0);
    expect(stats.healthScore).toBeLessThanOrEqual(100);
  });

  it("builds chart data from current tasks and members", () => {
    const charts = buildChartData(defaultData.tasks, defaultData.members);

    expect(charts.statusDistribution).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: "In Progress", value: 2 })])
    );
    expect(charts.memberLoad).toEqual(
      expect.arrayContaining([expect.objectContaining({ member: "Mira Chen" })])
    );
    expect(charts.progressTrend.length).toBeGreaterThanOrEqual(4);
  });

  it("builds 3D visualization data with task-linked values", () => {
    const visual = buildVisualizationData(defaultData.tasks);

    expect(visual.nodeCount).toBe(defaultData.tasks.length);
    expect(visual.coreScale).toBeGreaterThan(0.7);
    expect(visual.riskIntensity).toBeGreaterThanOrEqual(0);
    expect(visual.statusColumns).toHaveLength(5);
  });

  it("falls back to default data when localStorage data is corrupted", () => {
    const storage: StorageLike = {
      getItem: () => "{broken json",
      setItem: () => undefined,
      removeItem: () => undefined
    };

    const result = loadFromStorage(storage, defaultData);

    expect(result.restored).toBe(false);
    expect(result.data.tasks).toHaveLength(defaultData.tasks.length);
    expect(result.error).toContain("恢复");
  });

  it("rejects invalid JSON imports with a clear error", () => {
    const result = parseImportedData('{"tasks":[{"id":"x"}]}');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("导入");
    }
  });
});
