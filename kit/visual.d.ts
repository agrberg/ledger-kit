import type { Page } from '@playwright/test';

export const THEME_STORAGE_KEY: string;
export const DESKTOP_WIDTH: number;
export const MOBILE_WIDTH: number;
export function prepareForScreenshot(page: Page, state: { theme: 'light' | 'dark'; width: number }): Promise<void>;
export function visualPages(pages: { name: string; path?: string; prepare?: (page: Page) => Promise<void> }[]): void;
