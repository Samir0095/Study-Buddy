import { describe, test, expect } from 'vitest';
import { filterTasks, sortTasks } from '../utils/plannerHelpers';

describe('Study Planner Helper Function Unit Tests', () => {
  const mockTasks = [
    {
      id: '1',
      title: 'Database Transactions',
      subject: 'DBMS',
      priority: 'HIGH',
      deadline: '2026-08-15T00:00:00.000Z',
      estimatedHours: 3.5,
      createdAt: '2026-08-01T10:00:00.000Z',
    },
    {
      id: '2',
      title: 'Integrations Problems',
      subject: 'Calculus',
      priority: 'LOW',
      deadline: '2026-08-20T00:00:00.000Z',
      estimatedHours: 1.5,
      createdAt: '2026-08-02T10:00:00.000Z',
    },
    {
      id: '3',
      title: 'ER Diagram Design',
      subject: 'DBMS',
      priority: 'MEDIUM',
      deadline: '2026-08-12T00:00:00.000Z',
      estimatedHours: 2.0,
      createdAt: '2026-08-03T10:00:00.000Z',
    },
  ];

  test('Filter by subject (case-insensitive search)', () => {
    const filters = { subject: 'dbms', priority: '' };
    const filtered = filterTasks(mockTasks, filters);
    expect(filtered.length).toBe(2);
    expect(filtered.map((t) => t.id)).toContain('1');
    expect(filtered.map((t) => t.id)).toContain('3');
  });

  test('Filter by priority (exact match)', () => {
    const filters = { subject: '', priority: 'HIGH' };
    const filtered = filterTasks(mockTasks, filters);
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe('1');
  });

  test('Sort by deadline ascending', () => {
    const sorted = sortTasks(mockTasks, 'deadline', 'asc');
    expect(sorted[0].id).toBe('3'); // Aug 12 (first)
    expect(sorted[1].id).toBe('1'); // Aug 15
    expect(sorted[2].id).toBe('2'); // Aug 20
  });

  test('Sort by priority descending', () => {
    const sorted = sortTasks(mockTasks, 'priority', 'desc');
    expect(sorted[0].id).toBe('1'); // HIGH (3)
    expect(sorted[1].id).toBe('3'); // MEDIUM (2)
    expect(sorted[2].id).toBe('2'); // LOW (1)
  });

  test('Sort by estimated time ascending', () => {
    const sorted = sortTasks(mockTasks, 'estimatedHours', 'asc');
    expect(sorted[0].id).toBe('2'); // 1.5 hrs
    expect(sorted[1].id).toBe('3'); // 2.0 hrs
    expect(sorted[2].id).toBe('1'); // 3.5 hrs
  });
});
