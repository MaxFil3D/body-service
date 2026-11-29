import type { AppState, HistoryEntry, Language, ProfileId, ServiceItem, Theme } from '../types';
import { createCorePresetItems } from './presets';
import { getTodayIso, isValidIsoDate } from './schedule';

export const STORAGE_KEY = 'bodyservice_v1';

const VALID_PROFILES: ReadonlySet<string> = new Set<ProfileId>(['base', 'canada', 'ukraine']);
const VALID_LANGUAGES: ReadonlySet<string> = new Set<Language>(['ua', 'en']);
const VALID_THEMES: ReadonlySet<string> = new Set<Theme>(['light', 'dark']);

export function detectDefaultLanguage(): Language {
  if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
    return navigator.language.toLowerCase().startsWith('uk') ? 'ua' : 'en';
  }
  return 'ua';
}

export function createDefaultState(todayIso: string = getTodayIso()): AppState {
  const profile: ProfileId = 'base';
  return {
    version: 1,
    profile,
    language: detectDefaultLanguage(),
    theme: 'dark',
    items: createCorePresetItems(profile, todayIso),
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeHistory(raw: unknown): HistoryEntry[] | null {
  if (!Array.isArray(raw)) return null;
  const result: HistoryEntry[] = [];
  for (const entry of raw) {
    if (!isPlainObject(entry)) return null;
    if (typeof entry.date !== 'string' || !isValidIsoDate(entry.date)) return null;
    if (entry.note !== undefined && typeof entry.note !== 'string') return null;
    result.push({
      date: entry.date,
      ...(entry.note ? { note: entry.note.slice(0, 500) } : {}),
    });
  }
  return result;
}

function sanitizeItem(raw: unknown): ServiceItem | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || raw.id.trim().length === 0) return null;
  if (
    typeof raw.intervalMonths !== 'number' ||
    !Number.isInteger(raw.intervalMonths) ||
    raw.intervalMonths < 1 ||
    raw.intervalMonths > 240
  ) {
    return null;
  }

  if (raw.lastDate !== null && (typeof raw.lastDate !== 'string' || !isValidIsoDate(raw.lastDate))) {
    return null;
  }

  const presetId = typeof raw.presetId === 'string' && raw.presetId.trim() ? raw.presetId : undefined;
  const customTitle =
    typeof raw.customTitle === 'string' && raw.customTitle.trim()
      ? raw.customTitle.trim().slice(0, 120)
      : undefined;

  if (!presetId && !customTitle) return null;

  const note = typeof raw.note === 'string' ? raw.note.slice(0, 500) : '';
  const history = raw.history === undefined ? [] : sanitizeHistory(raw.history);
  if (history === null) return null;

  const createdAt =
    typeof raw.createdAt === 'string' && isValidIsoDate(raw.createdAt)
      ? raw.createdAt
      : getTodayIso();

  return {
    id: raw.id.slice(0, 80),
    ...(presetId ? { presetId } : {}),
    ...(customTitle ? { customTitle } : {}),
    intervalMonths: raw.intervalMonths,
    lastDate: raw.lastDate,
    note,
    history,
    createdAt,
  };
}

export type ParseResult =
  | { ok: true; state: AppState }
  | { ok: false; error: 'invalid_json' | 'invalid_schema' };

export function parseAndValidateState(rawJson: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'invalid_json' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'invalid_schema' };
  }
  if (parsed.version !== 1) {
    return { ok: false, error: 'invalid_schema' };
  }
  if (typeof parsed.profile !== 'string' || !VALID_PROFILES.has(parsed.profile)) {
    return { ok: false, error: 'invalid_schema' };
  }
  if (typeof parsed.language !== 'string' || !VALID_LANGUAGES.has(parsed.language)) {
    return { ok: false, error: 'invalid_schema' };
  }
  if (typeof parsed.theme !== 'string' || !VALID_THEMES.has(parsed.theme)) {
    return { ok: false, error: 'invalid_schema' };
  }
  if (!Array.isArray(parsed.items)) {
    return { ok: false, error: 'invalid_schema' };
  }

  const items: ServiceItem[] = [];
  for (const rawItem of parsed.items) {
    const item = sanitizeItem(rawItem);
    if (!item) return { ok: false, error: 'invalid_schema' };
    items.push(item);
  }

  return {
    ok: true,
    state: {
      version: 1,
      profile: parsed.profile as ProfileId,
      language: parsed.language as Language,
      theme: parsed.theme as Theme,
      items,
    },
  };
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function loadState(storage: Pick<Storage, 'getItem'> | null = getSafeLocalStorage()): AppState {
  if (!storage) return createDefaultState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const res = parseAndValidateState(raw);
    return res.ok ? res.state : createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function saveState(
  state: AppState,
  storage: Pick<Storage, 'setItem'> | null = getSafeLocalStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}
