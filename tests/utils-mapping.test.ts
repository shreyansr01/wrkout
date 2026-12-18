import { describe, it, expect } from 'vitest';
import {
  normalizeDaySlug,
  sortWorkoutDays,
  formatDayTabLabel,
  formatDayTitle,
  getDisplayWorkoutDays,
} from '@/lib/utils';
import type { WorkoutDay } from '@/lib/types';

function makeDay(overrides: Partial<WorkoutDay>): WorkoutDay {
  return {
    id: 'day-1',
    workout_id: 'w-1',
    day_id: 'push',
    name: 'Push Day',
    exercises: [],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('workout day mapping utilities', () => {
  it('normalizes standard and plural day slugs while preserving custom slugs', () => {
    expect(normalizeDaySlug('Legs')).toBe('leg');
    expect(normalizeDaySlug('leg')).toBe('leg');
    expect(normalizeDaySlug('Flexible')).toBe('flex');
    expect(normalizeDaySlug('custom')).toBe('flex');
    expect(normalizeDaySlug(' Upper ')).toBe('upper');
  });

  it('formats flexible tab labels and titles', () => {
    expect(formatDayTabLabel('legs')).toBe('Legs');
    expect(formatDayTabLabel('upper')).toBe('Upper');
    expect(formatDayTitle('legs')).toBe('Legs Day');
    expect(formatDayTitle('upper')).toBe('Upper Day');
    expect(formatDayTitle('push', 'Heavy Chest')).toBe('Heavy Chest');
  });

  it('sorts standard days in PPL + Flex order and custom days alphabetically after', () => {
    const sorted = sortWorkoutDays([
      makeDay({ id: '4', day_id: 'upper', name: 'Upper' }),
      makeDay({ id: '3', day_id: 'flex', name: 'Flex Day' }),
      makeDay({ id: '2', day_id: 'legs', name: 'Legs Day' }),
      makeDay({ id: '1', day_id: 'push', name: 'Push Day' }),
    ]);

    expect(sorted.map((d) => d.day_id)).toEqual(['push', 'legs', 'flex', 'upper']);
  });

  it('returns real workout days when present and safe fallback days only when none exist', () => {
    const customDays = [
      makeDay({ id: 'u1', day_id: 'upper', name: 'Upper A' }),
      makeDay({ id: 'l1', day_id: 'lower', name: 'Lower A' }),
    ];

    const displayCustom = getDisplayWorkoutDays(customDays, 'w-1');
    expect(displayCustom).toHaveLength(2);
    expect(displayCustom.map((d) => d.day_id)).toEqual(['lower', 'upper']);

    const fallback = getDisplayWorkoutDays([], 'w-empty');
    expect(fallback.map((d) => d.day_id)).toEqual(['push', 'pull', 'leg', 'flex']);
    expect(fallback.every((d) => d.id === '')).toBe(true);
  });
});
