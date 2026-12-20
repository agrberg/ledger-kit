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
