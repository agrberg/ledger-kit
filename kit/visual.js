import { expect, test } from '@playwright/test';

/** Same value as THEME_KEY in src/preference.ts; a test keeps them equal. */
export const THEME_STORAGE_KEY = 'ledger-theme:theme:v1';

export const DESKTOP_WIDTH = 1100;
export const MOBILE_WIDTH = 390;

/**
 * Puts the page in a fixed state before a screenshot: viewport width, a saved theme, and no animation.
 *
 * @param {import('@playwright/test').Page} page
 * @param {{ theme: 'light' | 'dark', width: number }} state
 */
export async function prepareForScreenshot(page, { theme, width }) {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    /** @type {[string, string]} */ ([THEME_STORAGE_KEY, theme]),
  );
}

/**
 * Registers a full-page screenshot test for each page in light, dark, and a phone width.
 * `prepare` puts the page in the state to capture, for example by filling a form.
 *
 * @param {{ name: string, path?: string, prepare?: (page: import('@playwright/test').Page) => Promise<void> }[]} pages
 */
export function visualPages(pages) {
  const states = [
    { suffix: 'light', theme: 'light', width: DESKTOP_WIDTH },
    { suffix: 'dark', theme: 'dark', width: DESKTOP_WIDTH },
    { suffix: 'mobile', theme: 'light', width: MOBILE_WIDTH },
  ];
  for (const { name, path = '', prepare } of pages) {
    for (const { suffix, theme, width } of states) {
      test(`visual ${name} ${suffix}`, async ({ page }) => {
        await prepareForScreenshot(page, { theme: /** @type {'light' | 'dark'} */ (theme), width });
        await page.goto(path);
        await prepare?.(page);
        await expect(page).toHaveScreenshot(`${name}-${suffix}.png`, { fullPage: true, maxDiffPixels: 0 });
      });
    }
  }
}
