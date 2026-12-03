import { describe, expect, it } from 'vitest';
import { calculatePilotProgress } from '../pilot';
import type { ServiceItem } from '../../types';

function item(over: Partial<ServiceItem> = {}): ServiceItem {
  return {
    id: 'x',
    intervalMonths: 12,
    lastDate: null,
    note: '',
    history: [],
    createdAt: '2026-01-01',
    ...over,
  };
}

describe('calculatePilotProgress', () => {
  it('starts at level 1 with no data', () => {
    const p = calculatePilotProgress([]);
    expect(p).toMatchObject({ xp: 0, level: 1, intoLevel: 0, toNext: 100, rankIndex: 0 });
  });

  it('counts marked items and history entries', () => {
    const p = calculatePilotProgress([
      item({ lastDate: '2026-02-01', history: [{ date: '2025-01-01' }, { date: '2024-01-01' }] }),
      item({ lastDate: null }),
    ]);
    expect(p.xp).toBe(20);
  });

  it('levels up every 100 XP and caps the rank', () => {
    const many = Array.from({ length: 50 }, () => item({ lastDate: '2026-01-01', history: [{ date: '2025-01-01' }] }));
    const p = calculatePilotProgress(many); // 50 * 15 = 750 XP
    expect(p.level).toBe(8);
    expect(p.rankIndex).toBe(4);
    expect(p.intoLevel).toBe(50);
  });
});
