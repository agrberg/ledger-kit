import AxeBuilder from '@axe-core/playwright';
import { defineConfig, devices, expect } from '@playwright/test';

const PORT = 4173;

/**
 * The config every app uses: Chromium only, against a production build served by vite preview under the app's
 * GitHub Pages path.
 *
 * @param {{ base: string, testDir?: string }} options `base` is the Pages path segment, for example `adp-worksheet`.
 */
export function playwrightConfig({ base, testDir = 'e2e' }) {
  const baseURL = `http://localhost:${PORT}/${base}/`;
  return defineConfig({
    testDir,
    forbidOnly: Boolean(process.env.CI),
    use: { baseURL },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
      command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
    },
  });
}

const CSP_CONSOLE_MESSAGE = /content security policy/i;

/**
 * Loads a page and asserts it carries a strict policy, raised no violation, and requested nothing from another
 * origin. The page needs an h1.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} [path]
 */
export async function expectStrictCspAndNoOutsideRequest(page, path = '') {
  const origins = new Set();
  const violations = [];
  page.on('request', (request) => origins.add(new URL(request.url()).origin));
  page.on('console', (message) => {
    if (CSP_CONSOLE_MESSAGE.test(message.text())) violations.push(message.text());
  });

  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');

  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /default-src 'self'/,
  );
  expect(violations).toEqual([]);
  expect([...origins]).toEqual([new URL(page.url()).origin]);
}

/**
 * Settles animation before an axe scan. A fade that is mid-way when axe samples contrast reports a false failure.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function reduceMotion(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
}

/**
 * Runs axe on the page as it stands and lists each violation with its selectors, so an empty list is the pass.
 *
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<string[]>}
 */
export async function axeViolations(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(' | ')}`);
}
