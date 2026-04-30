import { describe, expect, it } from "vitest";
import { initialTasks, members } from "../data";
import { getChartData, getDashboardStats, getFilteredTasks, getHealthSceneData, getSortedTasks } from "../selectors";
const baseFilters = {
    query: "",
    status: "all",
    priority: "all",
    assigneeId: "all",
    riskLevel: "all",
    tag: "all"
};
describe("getDashboardStats with initial data", () => {
    const stats = getDashboardStats(initialTasks);
    it("counts total tasks as 10", () => {
        expect(stats.totalTasks).toBe(10);
    });
    it("counts done tasks as 2", () => {
        expect(stats.doneTasks).toBe(2);
    });
    it("counts urgent tasks as 2", () => {
        expect(stats.urgentTasks).toBe(2);
    });
    it("counts at-risk + blocked tasks as 3", () => {
        expect(stats.riskTasks).toBe(3);
    });
    it("computes averageProgress as 49", () => {
        expect(stats.averageProgress).toBe(49);
    });
    it("computes dueSoonTasks as 6", () => {
        expect(stats.dueSoonTasks).toBe(6);
    });
    it("computes healthScore as 31", () => {
        expect(stats.healthScore).toBe(31);
    });
});
describe("getFilteredTasks", () => {
    it("searching for 'prompt' returns only t2", () => {
        const result = getFilteredTasks(initialTasks, {
            ...baseFilters,
            query: "prompt"
        });
        expect(result.map((t) => t.id)).toEqual(["t2"]);
    });
    it("filtering riskLevel = Blocked returns only t6", () => {
        const result = getFilteredTasks(initialTasks, {
            ...baseFilters,
            riskLevel: "Blocked"
        });
        expect(result.map((t) => t.id)).toEqual(["t6"]);
    });
    it("filtering by tag works", () => {
        const result = getFilteredTasks(initialTasks, {
            ...baseFilters,
            tag: "ai"
        });
        expect(result.map((t) => t.id).sort()).toEqual(["t2", "t7"]);
    });
});
describe("getSortedTasks", () => {
    it("priorityDesc places Urgent before High", () => {
        const result = getSortedTasks(initialTasks, "priorityDesc");
        const firstHighIdx = result.findIndex((t) => t.priority === "High");
        const lastUrgentIdx = (() => {
            for (let i = result.length - 1; i >= 0; i--) {
                if (result[i].priority === "Urgent")
                    return i;
            }
            return -1;
        })();
        expect(lastUrgentIdx).toBeLessThan(firstHighIdx);
    });
    it("dueDateAsc puts earliest due date first", () => {
        const result = getSortedTasks(initialTasks, "dueDateAsc");
        expect(result[0].dueDate <= result[result.length - 1].dueDate).toBe(true);
    });
    it("does not mutate the original array", () => {
        const copy = [...initialTasks];
        getSortedTasks(initialTasks, "priorityDesc");
        expect(initialTasks).toEqual(copy);
    });
});
describe("getHealthSceneData", () => {
    const stats = getDashboardStats(initialTasks);
    const data = getHealthSceneData(stats);
    it("nodeCount equals 10 for initial 10 tasks", () => {
        expect(data.nodeCount).toBe(10);
    });
    it("coreScale is approximately 1.11", () => {
        expect(data.coreScale).toBeCloseTo(1.11, 2);
    });
    it("motionIntensity is approximately 0.81", () => {
        expect(data.motionIntensity).toBeCloseTo(0.81, 2);
    });
    it("nodeCount has a floor of 3 when there are no tasks", () => {
        const emptyStats = getDashboardStats([]);
        const emptyData = getHealthSceneData(emptyStats);
        expect(emptyData.nodeCount).toBe(3);
    });
    it("nodeCount caps at 24 for many tasks", () => {
        const many = Array.from({ length: 30 }).map((_, i) => ({
            ...initialTasks[0],
            id: `g${i}`,
            tags: [...initialTasks[0].tags]
        }));
        const manyStats = getDashboardStats(many);
        const manyData = getHealthSceneData(manyStats);
        expect(manyData.nodeCount).toBe(24);
    });
});
describe("getChartData", () => {
    it("returns counts for every status, priority, and member", () => {
        const data = getChartData(initialTasks, members);
        expect(data.byStatus.length).toBe(5);
        expect(data.byPriority.length).toBe(4);
        expect(data.byMember.length).toBe(members.length);
        const totalByStatus = data.byStatus.reduce((s, d) => s + d.value, 0);
        expect(totalByStatus).toBe(initialTasks.length);
    });
});
