import type { Scenarios } from './scenarios.ts';

export interface ScenarioStore<T> {
  load(): Scenarios<T>;
  save(scenarios: Scenarios<T>): void;
}

interface LocalScenarioStoreOptions<T> {
  /** The localStorage key. Include the app name, since apps on one origin share storage. */
  key: string;
  /** What to store for one scenario. Defaults to the value itself. */
  encode?: (value: T) => unknown;
  /** Turns one stored entry back into a scenario, or null to drop it. */
  decode: (stored: unknown) => T | null;
}

/** Saved scenarios in localStorage. A full or blocked store makes saves no-ops, so scenarios last until the page closes. */
export function localScenarioStore<T>({
  key,
  encode = (value) => value,
  decode,
}: LocalScenarioStoreOptions<T>): ScenarioStore<T> {
  return {
    load() {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return {};
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        const decoded = Object.entries(parsed).map(([name, stored]): [string, T | null] => {
          try {
            return [name, decode(stored)];
          } catch {
            return [name, null];
          }
        });
        return Object.fromEntries(decoded.filter((entry): entry is [string, T] => entry[1] !== null));
      } catch {
        return {};
      }
    },
    save(scenarios) {
      try {
        const encoded = Object.entries(scenarios).map(([name, value]) => [name, encode(value)]);
        localStorage.setItem(key, JSON.stringify(Object.fromEntries(encoded)));
      } catch {
        // Storage can be full or blocked in private browsing.
      }
    },
  };
}
