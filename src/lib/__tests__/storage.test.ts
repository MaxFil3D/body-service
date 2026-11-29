import { describe, expect, it } from 'vitest';
import { createDefaultState, exportStateJson, loadState, parseAndValidateState, saveState, STORAGE_KEY } from '../storage';

describe('storage & JSON backup', () => {
  it('creates default state with 6 core presets', () => {
    const state = createDefaultState('2026-11-29');
    expect(state.version).toBe(1);
    expect(state.items).toHaveLength(6);
  });

  it('round-trips valid state through export and parseAndValidateState', () => {
    const state = createDefaultState('2026-11-29');
    state.items[0].lastDate = '2026-11-01';
    state.items[0].note = 'Dental clinic';
    state.items[0].history = [{ date: '2026-05-01', note: 'Prev' }];

    const json = exportStateJson(state);
    const parsed = parseAndValidateState(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state).toEqual(state);
    }
  });

  it('rejects malformed JSON safely', () => {
    const res = parseAndValidateState('{broken json');
    expect(res).toEqual({ ok: false, error: 'invalid_json' });
  });

  it('rejects invalid schema or tampered item intervals', () => {
    const badSchema = JSON.stringify({
      version: 1,
      profile: 'base',
      language: 'ua',
      theme: 'light',
      items: [{ id: 'x', presetId: 'dentist', intervalMonths: -5, lastDate: null, note: '', history: [] }],
    });
    expect(parseAndValidateState(badSchema)).toEqual({ ok: false, error: 'invalid_schema' });

    const badDate = JSON.stringify({
      version: 1,
      profile: 'base',
      language: 'ua',
      theme: 'light',
      items: [{ id: 'x', presetId: 'dentist', intervalMonths: 6, lastDate: 'not-a-date', note: '', history: [] }],
    });
    expect(parseAndValidateState(badDate)).toEqual({ ok: false, error: 'invalid_schema' });
  });

  it('loads and saves to mock Storage using bodyservice_v1 key', () => {
    const mem = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
    };
    const state = createDefaultState('2026-11-29');
    expect(saveState(state, mockStorage)).toBe(true);
    expect(mem.has(STORAGE_KEY)).toBe(true);

    const loaded = loadState(mockStorage);
    expect(loaded).toEqual(state);
  });
});
