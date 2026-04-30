import { describe, it, expect } from 'vitest';
import { getFilteredTasks, getSortedTasks, getDashboardStats, getChartData, getHealthSceneData } from '../selectors';
import { initialTasks, members, CURRENT_DATE } from '../data';
import type { Task, Filters } from '../types';

const defaultFilters: Filters = {
  query: '',
  status: 'all',
  priority: 'all',
  assigneeId: 'all',
  riskLevel: 'all',
  tag: 'all',
};

describe('getFilteredTasks', () => {
  it('returns all tasks with default filters', () => {
    const result = getFilteredTasks(initialTasks, defaultFilters);
    expect(result).toHaveLength(10);
  });

  it('filters by query (case insensitive)', () => {
    const result = getFilteredTasks(initialTasks, { ...defaultFilters, query: 'prompt' });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('t2');
  });

  it('filters by status', () => {
    const result = getFilteredTasks(initialTasks, { ...defaultFilters, status: 'Done' });
    expect(result).toHaveLength(2);
    expect(result.every((t) => t.status === 'Done')).toBe(true);
  });

  it('filters by priority', () => {
    const result = getFilteredTasks(initialTasks, { ...defaultFilters, priority: 'Urgent' });
    expect(result).toHaveLength(2);
  });

  it('filters by assignee', () => {
    const result = getFilteredTasks(initialTasks, { ...defaultFilters, assigneeId: 'm3' });
    expect(result).toHaveLength(2);
  });

  it('filters by riskLevel', () => {
    const result = getFilteredTasks(initialTasks, { ...defaultFilters, riskLevel: 'Blocked' });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('t6');
  });

  it('filters by tag', () => {
    const result = getFilteredTasks(initialTasks, { ...defaultFilters, tag: 'ai' });
    expect(result).toHaveLength(2);
  });

  it('combines multiple filters', () => {
    const result = getFilteredTasks(initialTasks, {
      ...defaultFilters,
      status: 'In Progress',
      riskLevel: 'At Risk',
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('t2');
  });
});

describe('getSortedTasks', () => {
  it('sorts by dueDateAsc', () => {
    const result = getSortedTasks(initialTasks, 'dueDateAsc');
    for (let i = 1; i < result.length; i++) {
      expect(result[i].dueDate >= result[i - 1].dueDate).toBe(true);
    }
  });

  it('sorts by priorityDesc (Urgent before High)', () => {
    const result = getSortedTasks(initialTasks, 'priorityDesc');
    const urgentIdx = result.findIndex((t) => t.priority === 'Urgent');
    const highIdx = result.findIndex((t) => t.priority === 'High' && t.id !== result[urgentIdx]?.id);
    // First Urgent should come before first High
    const firstUrgent = result.findIndex((t) => t.priority === 'Urgent');
    const firstHigh = result.findIndex((t) => t.priority === 'High');
    expect(firstUrgent).toBeLessThan(firstHigh);
  });

  it('sorts by progressDesc', () => {
    const result = getSortedTasks(initialTasks, 'progressDesc');
    for (let i = 1; i < result.length; i++) {
      expect(result[i].progress <= result[i - 1].progress).toBe(true);
    }
  });

  it('sorts by riskDesc', () => {
    const result = getSortedTasks(initialTasks, 'riskDesc');
    const riskOrder: Record<string, number> = { Blocked: 3, 'At Risk': 2, Normal: 1 };
    for (let i = 1; i < result.length; i++) {
      expect(riskOrder[result[i].riskLevel] <= riskOrder[result[i - 1].riskLevel]).toBe(true);
    }
  });
});

describe('getDashboardStats', () => {
  it('initial data total tasks is 10', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.totalTasks).toBe(10);
  });

  it('initial done tasks is 2', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.doneTasks).toBe(2);
  });

  it('initial urgent tasks is 2', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.urgentTasks).toBe(2);
  });

  it('initial risk tasks is 3', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.riskTasks).toBe(3);
  });

  it('initial average progress is 49', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.averageProgress).toBe(49);
  });

  it('initial dueSoon tasks is 6', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.dueSoonTasks).toBe(6);
  });

  it('initial healthScore is 31', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.healthScore).toBe(31);
  });

  it('returns zeros for empty tasks', () => {
    const stats = getDashboardStats([]);
    expect(stats.totalTasks).toBe(0);
    expect(stats.averageProgress).toBe(0);
    expect(stats.healthScore).toBe(0);
  });
});

describe('getChartData', () => {
  it('returns status distribution', () => {
    const data = getChartData(initialTasks, members);
    expect(data.statusDistribution).toHaveLength(5);
    expect(data.statusDistribution.find((d) => d.status === 'Done')!.count).toBe(2);
  });

  it('returns priority distribution', () => {
    const data = getChartData(initialTasks, members);
    expect(data.priorityDistribution).toHaveLength(4);
  });

  it('returns member workload', () => {
    const data = getChartData(initialTasks, members);
    expect(data.memberWorkload).toHaveLength(4);
  });
});

describe('getHealthSceneData', () => {
  it('initial nodeCount is 10', () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.nodeCount).toBe(10);
  });

  it('initial coreScale is approximately 1.11', () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.coreScale).toBeCloseTo(1.11, 1);
  });

  it('initial motionIntensity is approximately 0.81', () => {
    const data = getHealthSceneData(initialTasks);
    expect(data.motionIntensity).toBeCloseTo(0.81, 1);
  });

  it('empty tasks has nodeCount of at least 3', () => {
    const data = getHealthSceneData([]);
    expect(data.nodeCount).toBeGreaterThanOrEqual(3);
  });

  it('nodeCount does not exceed 24', () => {
    const manyTasks: Task[] = Array.from({ length: 50 }, (_, i) => ({
      ...initialTasks[0],
      id: `t_extra_${i}`,
    }));
    const data = getHealthSceneData(manyTasks);
    expect(data.nodeCount).toBeLessThanOrEqual(24);
  });
});