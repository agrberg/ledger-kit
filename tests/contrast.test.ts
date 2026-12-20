/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { contrastRatio, parseTokens } from '../src/contrast.ts';

const css = readFileSync(new URL('../css/tokens.css', import.meta.url), 'utf8');
const light = parseTokens(css.slice(css.indexOf(':root {'), css.indexOf(":root[data-theme='dark']")));
const dark = parseTokens(css.slice(css.indexOf(":root[data-theme='dark']"), css.indexOf('@media')));
const darkFromSystem = parseTokens(css.slice(css.indexOf('@media'), css.indexOf('@theme')));

const TEXT = 4.5;
const NON_TEXT = 3;

const surfaces = ['paper', 'paper-raised'];
const textOnSurface = ['ink', 'ink-muted', 'pass', 'fail', 'note'].flatMap((text) =>
  surfaces.map((surface) => ({ text, surface, minimum: TEXT })),
);
const pairs = [
  ...textOnSurface,
  { text: 'ink', surface: 'marker-fill', minimum: TEXT },
  ...surfaces.map((surface) => ({ text: 'border', surface, minimum: NON_TEXT })),
  ...surfaces.map((surface) => ({ text: 'focus', surface, minimum: NON_TEXT })),
  { text: 'border', surface: 'marker-fill', minimum: NON_TEXT },
  { text: 'ink-muted', surface: 'marker-fill', minimum: TEXT },
];

describe.each([
  ['light', light],
  ['dark', dark],
])('%s theme', (_name, tokens) => {
  test.each(pairs)('$text on $surface is at least $minimum:1', ({ text, surface, minimum }) => {
    expect(tokens[text], `missing --${text}`).toBeDefined();
    expect(tokens[surface], `missing --${surface}`).toBeDefined();
    expect(contrastRatio(tokens[text], tokens[surface])).toBeGreaterThanOrEqual(minimum);
  });
});

test('the system dark block repeats the dark theme values', () => {
  expect(darkFromSystem).toEqual(dark);
});

test('the rule color stays decorative: it is the only token allowed below 3:1', () => {
  expect(contrastRatio(light.rule, light.paper)).toBeLessThan(NON_TEXT);
});

test('a pair below the minimum fails the check', () => {
  expect(contrastRatio('#777777', '#808080')).toBeLessThan(TEXT);
});

test('every color token the components use is covered by the pairs above', () => {
  const components = readFileSync(new URL('../css/components.css', import.meta.url), 'utf8');
  const stamp = readFileSync(new URL('../css/stamp.css', import.meta.url), 'utf8');
  const used = new Set([...(components + stamp).matchAll(/var\(--([a-z-]+)\)/g)].map(([, name]) => name));
  const fonts = [...used].filter((name) => name.startsWith('font-'));
  const colors = [...used].filter((name) => !fonts.includes(name));
  const tested = new Set([...pairs.flatMap(({ text, surface }) => [text, surface]), 'rule', 'paper', 'paper-raised']);
  expect(colors.filter((name) => !tested.has(name))).toEqual([]);
});
