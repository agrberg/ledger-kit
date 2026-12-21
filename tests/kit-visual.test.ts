import { expect, test } from 'vitest';
import { THEME_STORAGE_KEY } from '../kit/visual.js';
import { THEME_KEY } from '../src/preference.ts';

test('the screenshot helper saves the theme under the key the theme reads', () => {
  expect(THEME_STORAGE_KEY).toBe(THEME_KEY);
});
