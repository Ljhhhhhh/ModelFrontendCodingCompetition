import { describe, it, expect } from 'vitest';
import { getDashboardStats, getFilteredTasks, getSortedTasks, getHealthSceneData } from '../selectors';
import { initialTasks } from '../data';

describe('selectors', () => {
  it('should calculate initial stats correctly', () => {
    const stats = getDashboardStats(initialTasks);
    expect(stats.totalTasks).toBe(10);
    expect(stats.doneTasks).toBe(2);
    expect(stats.urgentTasks).toBe(2);
    expect(stats.riskTasks).toBe(3);
    expect(stats.averageProgress).toBe(49);
    expect(stats.dueSoonTasks).toBe(6);
    expect(stats.healthScore).toBe(31);
  });

  it('should filter tasks by search query', () => {
    const result = getFilteredTasks(initialTasks, { query: 'prompt', status: 'all', priority: 'all', assigneeId: 'all', riskLevel: 'all', tag: 'all' });
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('t2');
  });

  it('should filter tasks by risk level', () => {
    const result = getFilteredTasks(initialTasks, { query: '', status: 'all', priority: 'all', assigneeId: 'all', riskLevel: 'Blocked', tag: 'all' });
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('t6');
  });

  it('should sort tasks by priorityDesc', () => {
    const sorted = getSortedTasks(initialTasks, 'priorityDesc');
    const urgentIndex = sorted.findIndex(t => t.priority === 'Urgent');
    const highIndex = sorted.findIndex(t => t.priority === 'High');
    expect(urgentIndex).toBeLessThan(highIndex);
  });

  it('should calculate health scene data correctly', () => {
    const stats = getDashboardStats(initialTasks);
    const sceneData = getHealthSceneData(stats);
    
    expect(sceneData.nodeCount).toBe(10);
    expect(sceneData.coreScale).toBeCloseTo(1.11, 2);
    expect(sceneData.motionIntensity).toBeCloseTo(0.81, 2);
  });

  it('should fallback nodeCount for empty tasks', () => {
    const stats = getDashboardStats([]);
    const sceneData = getHealthSceneData(stats);
    expect(sceneData.nodeCount).toBe(3);
  });

  it('should cap nodeCount at 24', () => {
    const manyTasks = Array.from({ length: 30 }).map((_, i) => ({ ...initialTasks[0], id: `t${i}` }));
    const stats = getDashboardStats(manyTasks);
    const sceneData = getHealthSceneData(stats);
    expect(sceneData.nodeCount).toBe(24);
  });
});
