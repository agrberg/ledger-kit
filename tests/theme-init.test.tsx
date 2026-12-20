import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import { THEME_KEY } from '../src/preference.ts';

const script = readFileSync(join(import.meta.dirname, '../src/theme-init.js'), 'utf8');
const run = () => new Function(script)();

afterEach(() => {
  delete document.documentElement.dataset.theme;
  window.localStorage.clear();
  vi.restoreAllMocks();
});

test('a saved dark or light theme is applied to the page before it paints', () => {
  window.localStorage.setItem(THEME_KEY, 'dark');
  run();
  expect(document.documentElement.dataset.theme).toBe('dark');
  window.localStorage.setItem(THEME_KEY, 'light');
  run();
  expect(document.documentElement.dataset.theme).toBe('light');
});

test('a value that is not a theme, and blocked storage, leave the page on the system theme', () => {
  window.localStorage.setItem(THEME_KEY, 'neon');
  run();
  expect(document.documentElement.dataset.theme).toBeUndefined();
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  expect(run).not.toThrow();
  expect(document.documentElement.dataset.theme).toBeUndefined();
});
