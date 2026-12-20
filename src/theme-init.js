// Runs before the first paint, so a saved choice does not flash the other theme. Key: src/preference.ts.
try {
  var savedTheme = localStorage.getItem('ledger-theme:theme:v1');
  if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.dataset.theme = savedTheme;
} catch {
  // Storage is blocked, so the page follows the system theme.
}
