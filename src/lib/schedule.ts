import type { BodyIndexSummary, EvaluatedServiceItem, ServiceItem, ServiceStatus } from '../types';

const MS_PER_DAY = 86_400_000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function toUtcMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function formatUtcDate(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addMonths(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const targetMonthIndex = m - 1 + months;
  const targetYear = y + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;

  // Clamp day to the last day of target month (e.g. Jan 31 + 1m -> Feb 28/29)
  const daysInTargetMonth = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, daysInTargetMonth);

  return formatUtcDate(Date.UTC(targetYear, normalizedMonth, clampedDay));
}

export function addDays(isoDate: string, days: number): string {
  return formatUtcDate(toUtcMs(isoDate) + days * MS_PER_DAY);
}

export function diffDays(fromIso: string, toIso: string): number {
  return Math.round((toUtcMs(toIso) - toUtcMs(fromIso)) / MS_PER_DAY);
}

export function evaluateServiceItem(
  item: ServiceItem,
  todayIso: string = getTodayIso()
): EvaluatedServiceItem {
  if (!item.lastDate || !isValidIsoDate(item.lastDate)) {
    return {
      item,
      nextDate: null,
      daysRemaining: null,
      percentRemaining: 0,
      status: 'due',
      isUnmarked: true,
    };
  }

  const nextDate = addMonths(item.lastDate, item.intervalMonths);
  const totalDays = Math.max(1, diffDays(item.lastDate, nextDate));
  const daysRemaining = diffDays(todayIso, nextDate);

  const rawPercent = Math.round((daysRemaining / totalDays) * 100);
  const percentRemaining = Math.max(0, Math.min(100, rawPercent));

  let status: ServiceStatus = 'ok';
  if (daysRemaining <= 0 || percentRemaining === 0) {
    status = 'due';
  } else if (percentRemaining <= 20 || daysRemaining <= 30) {
    status = 'soon';
  }

  return {
    item,
    nextDate,
    daysRemaining,
    percentRemaining,
    status,
    isUnmarked: false,
  };
}

export function calculateBodyIndex(
  items: ServiceItem[],
  todayIso: string = getTodayIso()
): { evaluated: EvaluatedServiceItem[]; summary: BodyIndexSummary } {
  const evaluated = items.map((item) => evaluateServiceItem(item, todayIso));

  let ok = 0;
  let soon = 0;
  let due = 0;
  let sumPercent = 0;

  for (const ev of evaluated) {
    sumPercent += ev.percentRemaining;
    if (ev.status === 'ok') ok += 1;
    else if (ev.status === 'soon') soon += 1;
    else due += 1;
  }

  const total = evaluated.length;
  const indexPercent = total === 0 ? 0 : Math.round(sumPercent / total);

  return {
    evaluated,
    summary: {
      indexPercent,
      counts: { ok, soon, due, total },
    },
  };
}
