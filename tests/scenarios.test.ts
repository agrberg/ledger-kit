import { describe, expect, it } from 'vitest';
import {
  hasScenario,
  normalizeName,
  removeScenario,
  renameScenario,
  saveScenario,
  scenarioNames,
  type Scenarios,
} from '../src/index.ts';

interface Plan {
  wages: string;
}
const plan = (wages = '0'): Plan => ({ wages });

describe('normalizeName', () => {
  it('trims surrounding whitespace', () => {
    expect(normalizeName('  Bonus year  ')).toBe('Bonus year');
  });

  it('returns null for empty or whitespace-only names', () => {
    expect(normalizeName('')).toBeNull();
    expect(normalizeName('   ')).toBeNull();
  });
});

describe('saveScenario', () => {
  it('adds a new named scenario', () => {
    expect(saveScenario({}, 'Base', plan('100')).Base.wages).toBe('100');
  });

  it('overwrites an existing name', () => {
    const next = saveScenario({ Base: plan('100') }, 'Base', plan('200'));
    expect(next.Base.wages).toBe('200');
    expect(Object.keys(next)).toEqual(['Base']);
  });

  it('returns a new object without mutating the original', () => {
    const start: Scenarios<Plan> = {};
    const next = saveScenario(start, 'Base', plan());
    expect(next).not.toBe(start);
    expect(start).toEqual({});
  });

  it('stores a decoupled copy of the value', () => {
    const live = plan('100');
    const next = saveScenario({}, 'Base', live);
    live.wages = '999';
    expect(next.Base.wages).toBe('100');
  });
});

describe('removeScenario', () => {
  it('removes a present key', () => {
    expect(Object.keys(removeScenario({ A: plan(), B: plan() }, 'A'))).toEqual(['B']);
  });

  it('is a no-op for an absent key and returns a new object', () => {
    const start = { A: plan() };
    const next = removeScenario(start, 'missing');
    expect(next).toEqual(start);
    expect(next).not.toBe(start);
  });
});

describe('renameScenario', () => {
  it('moves a value from the old name to the new name', () => {
    const next = renameScenario({ Old: plan('100') }, 'Old', 'New');
    expect(next.New.wages).toBe('100');
    expect(next.Old).toBeUndefined();
  });

  it('overwrites when the new name collides with a different existing key', () => {
    const next = renameScenario({ Old: plan('100'), Taken: plan('5') }, 'Old', 'Taken');
    expect(next.Taken.wages).toBe('100');
    expect(next.Old).toBeUndefined();
  });

  it('is a no-op when the old name does not exist', () => {
    const start = { A: plan() };
    expect(renameScenario(start, 'missing', 'New')).toEqual(start);
  });

  it('stores a decoupled copy of the moved value', () => {
    const original = plan('100');
    const next = renameScenario({ Old: original }, 'Old', 'New');
    next.New.wages = '999';
    expect(original.wages).toBe('100');
  });
});

describe('scenarioNames', () => {
  it('returns names in alphabetical order', () => {
    expect(scenarioNames({ charlie: plan(), alpha: plan(), bravo: plan() })).toEqual(['alpha', 'bravo', 'charlie']);
  });

  it('returns an empty array for an empty collection', () => {
    expect(scenarioNames({})).toEqual([]);
  });
});

describe.each(['__proto__', 'constructor', 'toString'])('a scenario named %s', (name) => {
  it('does not exist in an empty store', () => {
    expect(hasScenario({}, name)).toBe(false);
  });

  it('is listed after save and gone after remove', () => {
    const saved = saveScenario({}, name, plan());
    expect(hasScenario(saved, name)).toBe(true);
    expect(scenarioNames(saved)).toEqual([name]);
    expect(scenarioNames(removeScenario(saved, name))).toEqual([]);
  });

  it('survives being a rename target', () => {
    const renamed = renameScenario(saveScenario({}, 'plain', plan()), 'plain', name);
    expect(scenarioNames(renamed)).toEqual([name]);
  });
});

it('renaming a missing scenario with an inherited name changes nothing', () => {
  expect(scenarioNames(renameScenario({}, 'toString', 'x'))).toEqual([]);
});
