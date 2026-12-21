import { playwrightConfig } from './kit/playwright.js';
import fixtureConfig from './playwright.config.ts';

export default {
  ...playwrightConfig({ base: 'ledger-kit-fixture', testDir: 'visual' }),
  webServer: fixtureConfig.webServer,
};
