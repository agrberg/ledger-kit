import { expect, test } from '@playwright/test';
import { axeViolations, reduceMotion } from '__KIT__/kit/playwright';

test.beforeEach(async ({ page }) => {
  await reduceMotion(page);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(
    `the page has no automatically detectable accessibility violations in ${colorScheme}`,
    { tag: '@a11y' },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto('');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
    },
  );
}
