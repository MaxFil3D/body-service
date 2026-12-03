import type { ServiceItem } from '../types';

export const XP_PER_LEVEL = 100;
const XP_PER_MARKED_ITEM = 10;
const XP_PER_HISTORY_ENTRY = 5;
const RANK_COUNT = 5;

export interface PilotProgress {
  xp: number;
  level: number;
  intoLevel: number;
  toNext: number;
  rankIndex: number;
}

/**
 * Нейтральний прогрес профілактики: XP лише з даних самого трекера
 * (відмічені пункти + записи історії). Нічого не зберігається окремо.
 */
export function calculatePilotProgress(items: ServiceItem[]): PilotProgress {
  let xp = 0;
  for (const item of items) {
    if (item.lastDate) xp += XP_PER_MARKED_ITEM;
    xp += item.history.length * XP_PER_HISTORY_ENTRY;
  }
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const intoLevel = xp % XP_PER_LEVEL;
  return {
    xp,
    level,
    intoLevel,
    toNext: XP_PER_LEVEL - intoLevel,
    rankIndex: Math.min(level - 1, RANK_COUNT - 1),
  };
}
