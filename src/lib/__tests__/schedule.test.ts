import { describe, expect, it } from 'vitest';
import { addMonths, calculateBodyIndex, diffDays, evaluateServiceItem } from '../schedule';
import type { ServiceItem } from '../../types';

const makeItem = (overrides: Partial<ServiceItem> = {}): ServiceItem => ({
  id: 'test-1',
  presetId: 'dentist',
  intervalMonths: 6,
  lastDate: '2026-01-01',
  note: '',
  history: [],
  createdAt: '2026-01-01',
  ...overrides,
});

describe('schedule date math', () => {
  it('adds months accurately including month-end clamping', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29'); // leap year
    expect(addMonths('2026-05-15', 6)).toBe('2026-11-15');
    expect(addMonths('2026-05-15', 120)).toBe('2036-05-15');
  });

  it('computes exact day differences', () => {
    expect(diffDays('2026-01-01', '2026-01-31')).toBe(30);
    expect(diffDays('2026-01-31', '2026-01-01')).toBe(-30);
  });
});

describe('evaluateServiceItem', () => {
  it('marks unmarked item as due with 0%', () => {
    const res = evaluateServiceItem(makeItem({ lastDate: null }), '2026-06-01');
    expect(res.isUnmarked).toBe(true);
    expect(res.percentRemaining).toBe(0);
    expect(res.status).toBe('due');
    expect(res.nextDate).toBeNull();
  });

  it('returns ok status when plenty of time remains', () => {
    // 2026-01-01 + 6m = 2026-07-01 (181 days total)
    // On 2026-02-01, 150 days left -> ~83%
    const res = evaluateServiceItem(makeItem({ lastDate: '2026-01-01', intervalMonths: 6 }), '2026-02-01');
    expect(res.status).toBe('ok');
    expect(res.percentRemaining).toBe(83);
    expect(res.daysRemaining).toBe(150);
    expect(res.nextDate).toBe('2026-07-01');
  });

  it('returns soon status when <= 30 days remain even if > 20%', () => {
    // 1 month interval: 2026-06-01 -> 2026-07-01 (30 days)
    // On 2026-06-10 -> 21 days left (70%), but <= 30 days -> soon
    const res = evaluateServiceItem(makeItem({ lastDate: '2026-06-01', intervalMonths: 1 }), '2026-06-10');
    expect(res.status).toBe('soon');
    expect(res.daysRemaining).toBe(21);
  });

  it('returns soon status when <= 20% remains on long interval', () => {
    // 120 months: 2020-01-01 -> 2030-01-01 (~3653 days). 15% left (~548 days) -> soon
    const res = evaluateServiceItem(
      makeItem({ lastDate: '2020-01-01', intervalMonths: 120 }),
      '2028-08-01'
    );
    expect(res.status).toBe('soon');
    expect(res.percentRemaining).toBeLessThanOrEqual(20);
  });

  it('returns due status with 0% when overdue', () => {
    const res = evaluateServiceItem(makeItem({ lastDate: '2025-01-01', intervalMonths: 6 }), '2026-01-01');
    expect(res.status).toBe('due');
    expect(res.percentRemaining).toBe(0);
    expect(res.daysRemaining).toBeLessThan(0);
  });
});

describe('calculateBodyIndex', () => {
  it('computes average index and status counts', () => {
    const items: ServiceItem[] = [
      makeItem({ id: '1', lastDate: '2026-06-01', intervalMonths: 12 }), // 100% ok on 2026-06-01
      makeItem({ id: '2', lastDate: null }), // 0% due
    ];
    const { summary } = calculateBodyIndex(items, '2026-06-01');
    expect(summary.indexPercent).toBe(50);
    expect(summary.counts).toEqual({ ok: 1, soon: 0, due: 1, total: 2 });
  });
});
