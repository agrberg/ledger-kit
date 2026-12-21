import { expect, test } from '@playwright/test';
import { axeViolations, expectStrictCspAndNoOutsideRequest, reduceMotion } from '../kit/playwright.js';

test('the built fixture carries the policy and makes no outside request', async ({ page }) => {
  await expectStrictCspAndNoOutsideRequest(page);
});

test('a field with a help button is as tall as one without', async ({ page }) => {
  await page.goto('');
  const heights = await page
    .locator('.field')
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
