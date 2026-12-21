# ledger-theme

A paper-and-ink theme that looks like an IRS form: ink part headers, ruled lines, mono figures, a double-ruled site header, and a stamp for results. It ships design tokens, plain CSS classes, and a few React components that emit those classes. It has light and dark themes.

Apps use Tailwind v4 and Vite. The package ships source with no build step, so the app's tooling compiles it.

## Setup

```sh
npm install "git+https://github.com/agrberg/ledger-theme.git#v1.0.0"
```

`vite.config.ts`:

```ts
import { ledgerTheme } from 'ledger-theme/vite';

export default defineConfig({
  plugins: [react(), tailwindcss(), ledgerTheme()],
});
```

`src/index.css`, with the theme after Tailwind:

```css
@import 'tailwindcss';
@import 'ledger-theme/theme.css';
```

The plugin adds a blocking `<script src>` for `theme-init.js` to `<head>`, so a saved theme applies before the first paint. The page needs no inline script and no copy of the file in `public/`. In a build it writes `theme-init.js` at the root of `dist/`, unhashed.

The plugin also dedupes `react` and `react-dom`. A linked copy of this package has its own React in its `node_modules`, and two copies break hooks.

## Tokens

`ledger-theme/tokens.css` holds the palette and can be imported alone.

| Token                        | Use                                                      |
| ---------------------------- | -------------------------------------------------------- |
| `--paper`, `--paper-raised`  | page and raised surfaces                                 |
| `--ink`, `--ink-muted`       | text; muted text                                         |
| `--rule`                     | decorative hairlines only (below 3:1 on paper by design) |
| `--border`                   | control borders, 3:1 or better                           |
| `--pass`, `--fail`, `--note` | outcome colors, 4.5:1 on both surfaces                   |
| `--marker-fill`              | highlight for the selected row or the active item        |
| `--focus`                    | focus ring                                               |

`@theme inline` exposes them to Tailwind as `bg-paper`, `text-ink`, `text-ink-muted`, `border-border-strong`, `text-pass`, and so on, plus `font-display` (serif), `font-chrome` (system sans), and `font-figures` (mono).

`tests/contrast.test.ts` checks every text and border pair in light and dark. It also fails if a color token used in the component CSS is missing from the checked pairs.

## Dark mode

`<html data-theme="light|dark">` selects a theme. With no attribute, the page follows `prefers-color-scheme`. `dark:` utilities follow the same switch: `@custom-variant dark` matches `[data-theme='dark']`.

`THEME_KEY` (`ledger-theme:theme:v1`) names the `localStorage` entry. All apps on one origin share it, so a choice made in one app applies in the others.

## Classes

Element rules (`body`, `a`, `:focus-visible`, `::placeholder`) sit in `@layer base`. Component classes sit in `@layer components`. Tailwind utilities override both.

| Area     | Classes                                                                                                                                                                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Page     | `.page`, `.sr-only`                                                                                                                                                                                                                                                                                                                              |
| Site     | `.site-header`, `.site-header__bar`, `__wordmark`, `__subtitle`, `__nav`, `__toggle`, `.site-footer`                                                                                                                                                                                                                                             |
| Form     | `.part-header`, `__label`, `__title`; `.field`, `__label`, `__hint`, `__error`, `__link`; `.field-readout`; `.line-row`, `__number`, `__value`                                                                                                                                                                                                   |
| Table    | `.ledger-table` with `.num` cells, `aria-current="true"` on the highlighted row, `.ledger-table__sub` for a line under a figure. Add `.ledger-table--stack` and a `data-label` on each cell to show one card per row below 40rem.                                                                                                                |
| Controls | `.button` (tinted on hover, pressed in while clicked or `aria-pressed="true"`), `.toggle` (a `.button` label around a visually hidden checkbox or radio, pressed in while checked), `.button--quiet`, `.help-term`, `.popover`, `__hint`, `__close`, `.dialog`, `__title`, `__actions`, `.dialog--regions` with `__header`, `__body`, `__footer` |
| Result   | `.stamp`, `.stamp--pass`, `--fail`, `--note`, `__icon`, `__margin`                                                                                                                                                                                                                                                                               |
| Docs     | `.doc-section`, `.doc-table`, `.citation`, `.quote`                                                                                                                                                                                                                                                                                              |

Inputs and selects inside a `.field` take the form styling from the cell. A checkbox that is a direct child of a `.field` sits beside its label.

## React components

```tsx
import { CopyButton, Field, FieldGroup, LineRow, PartHeader, ResultStamp, SiteHeader, ThemeToggle } from 'ledger-theme';
```

| Component    | Props                                                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PartHeader` | `part: string`, `title: string`                                                                                                                                    |
| `CopyButton` | `label`, `copied`, `onClick`. Reads "Copied" in place of the label while `copied`, and stays the same width.                                                       |
| `Field`      | `label`, `hint?`, `help?`, `error?`, `children: (control) => ReactNode`. Spread `control` onto the input. It carries `id`, `aria-describedby`, and `aria-invalid`. |

`help` is a longer explanation. The label gets a dashed underline, and the text shows in a popover above it on hover and on click or tap. A click stays open until Escape or a click elsewhere, including into the control. Focusing the control does not open it. The popover is also in `aria-describedby`.
| `FieldGroup` | `hint?`, `children: (hintId) => ReactNode` |
| `LineRow` | `number`, `label`, `value` |
| `Modal` | `open`, `onClose`, `labelledBy?`, `className?`, `header?`, `footer?`, `children`. A native `<dialog>` opened with `showModal()`: Esc closes it, a backdrop click does not, and page scroll is locked while it is open. A `header` or `footer` pins that region and scrolls only the body. `useModalContainer()` returns the dialog element, so a child can portal a dropdown into it instead of the inert `document.body`. |
| `ResultStamp` | `tone: 'pass' \| 'fail' \| 'note'`, `word`, `icon?`, `margin?` |
| `SiteHeader` | `heading`, `subtitle?`, `children?` rendered as the nav |
| `ThemeToggle` | none |

The components import nothing from an app. Content comes in through props.

`ledger-theme` also exports `THEME_KEY`, `currentTheme`, `applyTheme`, `readStoredTheme`, `storeTheme`, and `ledger-theme/contrast` holds the WCAG helpers the contrast test uses.

## What stays in the app

These came from adp-worksheet and are specific to its screens, so they are not here: `.cohort-table`, `.bar--*`, `.chart*`, `.deferral-cell`, `.preset-menu`, `.check-row`, `.margin-note*`, `.tabs`, `.booklet`, `.toc`, `.worksheet`, `.field-grid*`, `.ledger-ratio`, `.ledger-status`, `.share`, `.inline-check`, `.cell-label`, `.derived`, and the `.fail-zone` forced-colors rule. Each is tied to one app's domain (a cohort table, a limit curve, a docs booklet) or to a layout that app owns.

Chart colors are app-specific as well. Check any new chart color against both paper tones.

## Development

```sh
npm test              # contrast, theme-init, plugin, and component tests
npm run lint
npm run typecheck
npm run format:check
```
