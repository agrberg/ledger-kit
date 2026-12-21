import { afterEach, describe, expect, it, vi } from 'vitest';
import { localScenarioStore, saveScenario } from '../src/index.ts';

interface Plan {
  wages: number;
}
const KEY = 'example-app:saved:v1';

// The node test environment has no localStorage.
function stubLocalStorage() {
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (entries.has(key) ? entries.get(key)! : null),
    setItem: (key: string, value: string) => void entries.set(key, value),
  });
  return entries;
}

const isPlan = (stored: unknown): Plan | null =>
  typeof stored === 'object' && stored !== null && typeof (stored as Plan).wages === 'number'
    ? { wages: (stored as Plan).wages }
    : null;
const store = () => localScenarioStore<Plan>({ key: KEY, decode: isPlan });

afterEach(() => vi.unstubAllGlobals());

describe('localScenarioStore', () => {
  it('round-trips scenarios', () => {
    stubLocalStorage();
    const s = store();
    s.save(saveScenario({}, 'Plan', { wages: 250000 }));
    expect(s.load()).toEqual({ Plan: { wages: 250000 } });
  });

  it('stores what encode returns and hands it to decode', () => {
    const entries = stubLocalStorage();
    const s = localScenarioStore<Plan>({
      key: KEY,
      encode: (plan) => `wages=${plan.wages}`,
      decode: (stored) => (typeof stored === 'string' ? { wages: Number(stored.replace('wages=', '')) } : null),
    });
    s.save({ Plan: { wages: 7 } });
    expect(entries.get(KEY)).toBe('{"Plan":"wages=7"}');
    expect(s.load()).toEqual({ Plan: { wages: 7 } });
  });

  it('returns no scenarios when nothing is stored', () => {
    stubLocalStorage();
    expect(store().load()).toEqual({});
  });

  it('returns no scenarios for unreadable or non-object data', () => {
    const entries = stubLocalStorage();
    for (const raw of ['not json', 'null', '"text"', '[1]']) {
      entries.set(KEY, raw);
      expect(store().load()).toEqual({});
    }
  });

  it('drops entries that decode to null or throw, and keeps the others', () => {
    const entries = stubLocalStorage();
    entries.set(KEY, JSON.stringify({ Good: { wages: 1 }, Bad: { wages: 'x' }, Missing: null, Boom: { boom: true } }));
    const s = localScenarioStore<Plan>({
      key: KEY,
      decode: (stored) => {
        if ((stored as { boom?: boolean } | null)?.boom) throw new Error('bad entry');
        return isPlan(stored);
      },
    });
    expect(Object.keys(s.load())).toEqual(['Good']);
  });

  it('does not throw when storage fails', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    });
    expect(store().load()).toEqual({});
    expect(() => store().save({ A: { wages: 1 } })).not.toThrow();
  });

  it.each(['__proto__', 'constructor', 'toString'])('round-trips a scenario named %s', (name) => {
    stubLocalStorage();
    const s = store();
    s.save(saveScenario({}, name, { wages: 1 }));
    expect(Object.keys(s.load())).toEqual([name]);
  });
});
