import { playwrightConfig } from './kit/playwright.js';

const BASE = 'ledger-kit-fixture';
const shared = playwrightConfig({ base: BASE });

// The fixture page has no package.json build script, so the server builds it directly.
export default {
  ...shared,
  testDir: 'e2e',
  webServer: {
    ...shared.webServer,
    command:
      `npx vite build tests/fixture --base /${BASE}/ --outDir ../../dist-fixture --emptyOutDir ` +
      `&& npx vite preview tests/fixture --outDir ../../dist-fixture --base /${BASE}/ --port 4173 --strictPort`,
  },
};
