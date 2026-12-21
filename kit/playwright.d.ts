import type { Page, PlaywrightTestConfig } from '@playwright/test';

export function playwrightConfig(options: { base: string; testDir?: string }): PlaywrightTestConfig;
export function expectStrictCspAndNoOutsideRequest(page: Page, path?: string): Promise<void>;
export function reduceMotion(page: Page): Promise<void>;
export function axeViolations(page: Page): Promise<string[]>;
