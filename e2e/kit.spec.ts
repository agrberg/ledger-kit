import { expect, test } from '@playwright/test';
import { axeViolations, expectStrictCspAndNoOutsideRequest, reduceMotion } from '../kit/playwright.js';

test('the built fixture carries the policy and makes no outside request', async ({ page }) => {
  await expectStrictCspAndNoOutsideRequest(page);
});

test('a field with a help button is as tall as one without', async ({ page }) => {
  await page.goto('');
  const heights = await page
    .locator('.field:has(#plain, #helped)')
    .evaluateAll((fields) => fields.map((field) => field.getBoundingClientRect().height));
  expect(heights).toHaveLength(2);
  expect(heights[1]).toBe(heights[0]);
});

test('an enabled button and a help button show the pointer, a disabled button does not, and a help icon is 16px', async ({
  page,
}) => {
  await page.goto('');
  const cursor = (selector: string) => page.locator(selector).evaluate((element) => getComputedStyle(element).cursor);
  expect(await cursor('#go')).toBe('pointer');
  expect(await cursor('.help-button')).toBe('pointer');
  expect(await cursor('#off')).toBe('not-allowed');
  const box = await page.locator('#icon').boundingBox();
  expect([box?.width, box?.height]).toEqual([16, 16]);
});

test('a checkbox field presses in like a button when checked, without moving anything', async ({ page }) => {
  await page.goto('');
  const field = page.locator('#owner-field');
  const label = field.locator('.field__label');
  const look = () =>
    label.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.boxShadow, s.borderTopColor, getComputedStyle(document.querySelector('#owner')!).cursor];
    });
  const before = [await field.boundingBox(), await look()];
  await page.locator('#owner').check();
  const after = [await field.boundingBox(), await look()];
  expect(after[0], 'checking moves or resizes nothing').toEqual(before[0]);
  expect((after[1] as string[])[0], 'checked looks pressed in').not.toBe((before[1] as string[])[0]);
  expect((before[1] as string[])[0]).toBe('none');
  expect((before[1] as string[])[2]).toBe('pointer');
  await page.locator('#owner').uncheck();
  expect(await look()).toEqual(before[1]);
});

test('a checkbox field with a long hint does not make the page wider than a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('');
  const [scrollWidth, clientWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});

test('a number box and a toggle share one row, and clicking the toggle text checks its box', async ({ page }) => {
  await page.goto('');
  const input = (await page.locator('#prior').boundingBox())!;
  const toggle = (await page.locator('#hired').locator('xpath=..').boundingBox())!;
  expect(toggle.y + toggle.height / 2).toBeCloseTo(input.y + input.height / 2, 0);
  expect(input.x + input.width).toBeLessThan(toggle.x);
  await page.getByText('New hire?').click();
  await expect(page.locator('#hired')).toBeChecked();
});

test('the check fails when the page lacks the policy', async ({ page }) => {
  await page.route('**/ledger-kit-fixture/', (route) =>
    route
      .fetch()
      .then((response) => response.text())
      .then((body) => route.fulfill({ contentType: 'text/html', body: body.replace(/<meta http-equiv[^>]*>/, '') })),
  );
  await expect(expectStrictCspAndNoOutsideRequest(page)).rejects.toThrow();
});

test(
  'axe finds nothing on the fixture, and lists a violation when one is introduced',
  { tag: '@a11y' },
  async ({ page }) => {
    await reduceMotion(page);
    await page.goto('');
    expect(await axeViolations(page)).toEqual([]);

    await page.evaluate(() => document.querySelector('main')!.insertAdjacentHTML('beforeend', '<img src="x.png">'));
    expect((await axeViolations(page)).join('\n')).toContain('image-alt');
  },
);
