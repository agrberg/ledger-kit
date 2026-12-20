import { expect, test } from '@playwright/test';
import { axeViolations, expectStrictCspAndNoOutsideRequest, reduceMotion } from '../kit/playwright.js';

test('the built fixture carries the policy and makes no outside request', async ({ page }) => {
  await expectStrictCspAndNoOutsideRequest(page);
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
