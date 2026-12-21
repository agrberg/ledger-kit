# Adoption review checklist

Run this when an app adopts the kit's theme. Each app copies the list, ticks it, and notes what it found.

Start the app with `npm run dev`, and for the production checks run `npm run build && npm run preview`.

## Checked by tool (tax-equivalent-yield)

Measured in headless Chrome against `npm run preview`, so these do not need a second look unless the markup changes.

- [x] First paint. A saved dark choice is applied at `DOMContentLoaded`, so the page does not flash light. Body background was `rgb(20, 24, 31)` at that moment.
- [x] A saved light choice beats a dark system setting. With no saved choice, the page follows the system setting.
- [x] The toggle sets `data-theme`, stores `ledger-theme:theme:v1`, and flips its label.
- [x] Under the `/tax-equivalent-yield/` base path, `theme-init.js` is the first script in `<head>`, both scripts are external, and the page makes no request to another origin.
- [x] The dialog opens centered in the window (x=326, width 448 in a 1100px window).
- [x] Keyboard order for the first six stops: source link, theme toggle, filing status, tax year, state, local rate. The focus ring is 3px solid `#1f4fa3` on paper.
- [x] At 500px the page has no horizontal overflow. The wide table scrolls inside its own wrapper.
- [x] The package's contrast test passes for every token pair in light and dark.

## Needs your eyes

Open the dev server and look.

1. **Overall look in light and dark.** Does it read as a form without feeling heavy? Check the ink part headers, the double rule under the site header, and the mono figures in inputs.
2. **Selects in mono.** Dropdown values such as state names use the figures font, as adp does for its selects. Decide whether names read better in the sans or serif font.
3. **Selected row.** In light, the marker fill (`#f6e27a`) under the selected table row is bright. Check that the bold figures stay readable and the radio is easy to see.
4. **Dark selected row.** The dark marker fill is a dim olive (`#3b3719`). Check that it still reads as "selected" against the paper rows.
5. **Native control chrome.** Radio buttons, checkboxes, and the select arrow use the browser's own drawing. Check them in both themes. `color-scheme` is set, so they should follow the theme.
6. **Placeholder and disabled fields.** Placeholder text uses `--ink-muted`. The disabled wages field (tick "Use the highest rates") is dimmed to 60%. Check that both are still legible. The contrast test covers `--ink-muted` but not the 60% opacity.
7. **Dialog.** Save a scenario, then use Rename and Delete. Check the title, spacing, that the dimmed backdrop covers the page in both themes, and that focus returns to the button you used when the dialog closes (not checked).
8. **Tablet and phone widths.** Resize through 768px and 390px. Headless Chrome cannot go below about 500px, so 390px has not been checked.
9. **Print.** Headless Chrome's PDF showed the paper background, the ink part headers, and no theme toggle. The interactive print dialog has "Background graphics" off by default, which headless does not model. `.part-header` sets `print-color-adjust: exact` so its bar should still print, but that is not verified. Check the dialog preview in light, and in dark (a dark page prints as a dark page).
10. **Font fallback.** Iowan Old Style ships on Apple platforms. On Windows or Linux the stack falls back to Palatino Linotype, then Georgia, then generic serif. Check the page in a browser without the first two, and look at line breaks in the table header.
11. **Tab and sharing.** Tab title, favicon, and the `theme-color` meta. The meta follows the system setting, not the toggle.
12. **Existing flows.** Copy link, then open the link in a new tab. Save, load, update, rename, and delete a scenario.

## Package notes

- A linked package needs React deduped. The plugin does it, so the app config needs nothing extra.
- Tailwind does not scan a linked package for utility classes. The package declares `@source "../src"` in `css/theme.css`, so the utilities its components use are generated. A package that holds class names outside `src` needs its own `@source` line in the app's CSS. tax-visualizer names one file of ledger-tax, `@source '../node_modules/ledger-tax/src/tax/format.ts';`, because Tailwind skips `node_modules`.
- Tailwind's preflight zeroes every margin. Any component class that depends on a UA margin, such as `.dialog`, sets it explicitly.
