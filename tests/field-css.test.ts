import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync(new URL('../css/components.css', import.meta.url), 'utf8');

test('a select and an input in a field share one rule that sets their height', () => {
  const rule = css.split('}').find((block) => block.includes('.field select {'));
  expect(rule, 'no rule for .field select').toBeDefined();
  // Browsers ignore line-height on a native select, so only an explicit height keeps the two the same.
  expect(rule).toContain(".field input:not([type='checkbox'])");
  expect(rule).toMatch(/(^|\s)height:\s*2\.5rem;/);
});

test('a pressed toggle, a pressed button, and a button being clicked share one rule', () => {
  const rule = css.split('}').find((block) => block.includes('.toggle:has(input:checked)'));
  expect(rule, 'no pressed rule for .toggle').toBeDefined();
  expect(rule).toContain('.button:where(:not(:disabled, .button--quiet)):active');
  expect(rule).toContain(".button[aria-pressed='true']");
  expect(rule).toContain('inset');
});

test('a hovered button is tinted but a pressed one keeps its pressed look', () => {
  const hover = css.indexOf('.button:where(:not(:disabled, .button--quiet)):hover');
  const pressed = css.indexOf('.toggle:has(input:checked)');
  expect(hover).toBeGreaterThan(-1);
  expect(pressed, 'the pressed rule must come after hover so it wins').toBeGreaterThan(hover);
});

test('a help label is a block so its underline does not change the field height', () => {
  const rule = css.split('}').find((block) => block.includes('.field__label--help {'));
  expect(rule).toMatch(/display:\s*block;/);
});

test('a quiet button has no tint or pressed look, only an underline on hover', () => {
  const quietHover = css.split('}').find((block) => block.includes('.button--quiet:hover'));
  expect(quietHover, 'no hover rule for .button--quiet').toBeDefined();
  expect(quietHover).toContain('text-decoration: underline');
});
