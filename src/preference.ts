export type Theme = 'light' | 'dark';

/** src/theme-init.js reads the same key before the first paint. */
export const THEME_KEY = 'ledger-theme:theme:v1';

export function readStoredTheme(storage?: Pick<Storage, 'getItem'>): Theme | null {
  try {
    const value = (storage ?? window.localStorage).getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function storeTheme(theme: Theme, storage?: Pick<Storage, 'setItem'>): void {
  try {
    (storage ?? window.localStorage).setItem(THEME_KEY, theme);
  } catch {
    // A browser that blocks storage still switches the theme for this page.
  }
}

/** The theme the page shows right now: the one theme-init applied, else a saved choice, else the system's. */
export function currentTheme(): Theme {
  const applied = document.documentElement.dataset.theme;
  if (applied === 'light' || applied === 'dark') return applied;
  const saved = readStoredTheme();
  if (saved) return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Applies a theme to the page and remembers it. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  storeTheme(theme);
}
