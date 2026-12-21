import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync(new URL('../css/components.css', import.meta.url), 'utf8');
const baseCss = readFileSync(new URL('../css/base.css', import.meta.url), 'utf8');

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
  expect(rule).toContain(".button--copy[data-copied='true']");
  expect(rule).toContain('inset');
});

test('a hovered button is tinted but a pressed one keeps its pressed look', () => {
  const hover = css.indexOf('.button:where(:not(:disabled, .button--quiet)):hover');
  const pressed = css.indexOf('.toggle:has(input:checked)');
  expect(hover).toBeGreaterThan(-1);
  expect(pressed, 'the pressed rule must come after hover so it wins').toBeGreaterThan(hover);
});

test('a help button is an icon at least 24px square, and the theme never uses the help cursor', () => {
  const rule = css.split('}').find((block) => block.includes('.help-button {'));
  expect(rule, 'no .help-button rule').toBeDefined();
  expect(rule).toMatch(/width:\s*1\.5rem;/);
  expect(rule).toMatch(/height:\s*1\.5rem;/);
  expect(css).not.toMatch(/cursor:\s*help/);
});

test('an enabled button gets the pointer from one base rule, which the button classes do not repeat', () => {
  const base = baseCss.split('}').find((block) => block.includes('button:not(:disabled)'));
  expect(base, 'no base rule for enabled buttons').toMatch(/cursor:\s*pointer;/);
  for (const selector of ['.button,', '.help-term {', '.help-button {']) {
    const rule = css.split('}').find((block) => block.includes(selector));
    expect(rule, selector).toBeDefined();
    expect(rule, `${selector} repeats the base cursor`).not.toMatch(/cursor:/);
  }
});

test("a help icon shares the help button's drawing, so the two cannot drift apart", () => {
  const rule = css.split('}').find((block) => block.includes('.help-icon') && block.includes('mask:'));
  expect(rule, 'no rule draws .help-icon').toContain('.help-button::before');
  expect(rule).toMatch(/background:\s*currentcolor;/);
});

test('a quiet button has no tint or pressed look, only an underline on hover', () => {
  const quietHover = css.split('}').find((block) => block.includes('.button--quiet:hover'));
  expect(quietHover, 'no hover rule for .button--quiet').toBeDefined();
  expect(quietHover).toContain('text-decoration: underline');
});

test('a help term is the same color as its text with a grey dashed underline', () => {
  const rule = css.split('}').find((block) => block.includes('.help-term {'));
  expect(rule).toMatch(/color:\s*inherit;/);
  expect(rule).toContain('text-decoration: underline dashed var(--ink-muted)');
});

test('a help term is at least 24px tall so it meets the WCAG touch-target minimum', () => {
  const rule = css.split('}').find((block) => block.includes('.help-term {'));
  expect(rule).toMatch(/min-height:\s*24px;/);
});

test('a copy button stacks its hidden idle label under the visible one so the width never changes', () => {
  const copy = css.split('}').find((block) => block.includes('.button--copy {'));
  expect(copy).toMatch(/display:\s*inline-grid;/);
  const stacked = css.split('}').find((block) => block.includes('.button--copy > * {'));
  expect(stacked).toMatch(/grid-area:\s*1\s*\/\s*1;/);
  const sizer = css.split('}').find((block) => block.includes('.button__sizer {'));
  expect(sizer).toMatch(/visibility:\s*hidden;/);
});

test('a table total row in a tfoot has a heavy rule above it and none below', () => {
  const rule = css.split('}').find((block) => block.includes('.ledger-table tfoot td'));
  expect(rule, 'no rule for .ledger-table tfoot').toBeDefined();
  expect(rule).toContain('.ledger-table tfoot th');
  expect(rule).toContain('border-top: 2px solid var(--ink)');
  expect(rule).toContain('border-bottom: none');
  expect(rule).toMatch(/font-weight:\s*700/);
});

test('a checkbox field shares the button and pressed rules, so the two cannot look different', () => {
  const label = ".field:has(> input[type='checkbox']) > .field__label";
  const rule = (needle: string) => css.split('}').find((block) => block.includes(needle));
  expect(rule('.button,\n  ' + label), 'the .button rule').toContain(label);
  expect(rule('.toggle:has(input:checked)'), 'the pressed rule').toContain(
    ".field:has(> input[type='checkbox']:checked) > .field__label",
  );
});
