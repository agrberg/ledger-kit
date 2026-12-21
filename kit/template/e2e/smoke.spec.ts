import { test } from '@playwright/test';
import { expectStrictCspAndNoOutsideRequest } from '__KIT__/kit/playwright';

test('the page loads with a strict content security policy and no outside request', async ({ page }) => {
  await expectStrictCspAndNoOutsideRequest(page);
});
