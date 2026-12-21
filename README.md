# ledger-kit

The shared toolkit for the ledger financial apps ([adp-worksheet](https://github.com/agrberg/adp-worksheet), [tax-equivalent-yield](https://github.com/agrberg/tax-equivalent-yield), [tax-visualizer](https://github.com/agrberg/tax-visualizer)). One package carries what every app would otherwise copy: the look, the Node standard, the CI and deploy workflows, and a scaffold that starts a new app with all of it wired.

| Part                                  | What an app gets                                                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [Theme](#theme)                       | A paper-and-ink look like an IRS form: design tokens, plain CSS classes, and a few React components, in light and dark        |
| [Tooling](#tooling)                   | Shared Prettier, oxlint, and TypeScript settings, a build-time CSP plugin, vitest projects, Playwright and screenshot helpers |
| [Reusable workflows](#tooling)        | CI, deploy, and a weekly dependency report that each app calls in about ten lines                                             |
| [Scaffold and sync](#start-a-new-app) | `ledger-kit new` creates an app, `ledger-kit sync` and `check` keep its shared files in step                                  |

Tax tables, the tax engine, and the yearly update tool are not here. They live in [ledger-tax](https://github.com/agrberg/ledger-tax).

Apps use Tailwind v4 and Vite. The package ships source with no build step, so the app's tooling compiles it.

## Start a new app

```sh
npx --package "git+https://github.com/agrberg/ledger-kit.git#v2" ledger-kit new my-app
cd my-app && npm install && npm run all
```

The new app has the theme, the tooling configs, the workflow callers, a starter page with unit, end-to-end, accessibility, and screenshot tests, and the managed block in its `CLAUDE.md`.

## Theme

Tokens, plain CSS classes, and a few React components that emit those classes: ink part headers, ruled lines, mono figures, a double-ruled site header, and a stamp for results.

### Use it in an existing app

```sh
npm install "git+https://github.com/agrberg/ledger-kit.git#v2"
```

`v2` is a tag that moves with each 2.x release. An app pins an exact tag such as `v2.3.0` to stay put until it chooses to bump.

`vite.config.ts`:

```ts
import { ledgerTheme } from 'ledger-kit/vite';

export default defineConfig({
  plugins: [react(), tailwindcss(), ledgerTheme()],
});
```

`src/index.css`, with the theme after Tailwind:

```css
@import 'tailwindcss';
@import 'ledger-kit/theme.css';
```

The plugin adds a blocking `<script src>` for `theme-init.js` to `<head>`, so a saved theme applies before the first paint. The page needs no inline script and no copy of the file in `public/`. In a build it writes `theme-init.js` at the root of `dist/`, unhashed.

The plugin also dedupes `react` and `react-dom`. A linked copy of this package has its own React in its `node_modules`, and two copies break hooks.

### Tokens

`ledger-kit/tokens.css` holds the palette and can be imported alone.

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

### Dark mode

`<html data-theme="light|dark">` selects a theme. With no attribute, the page follows `prefers-color-scheme`. `dark:` utilities follow the same switch: `@custom-variant dark` matches `[data-theme='dark']`.

`THEME_KEY` (`ledger-theme:theme:v1`) names the `localStorage` entry. The key keeps its original name so a choice saved before the package was renamed still applies. All apps on one origin share it, so a choice made in one app applies in the others.

### Cascade layers

The theme CSS sits in `@layer`s, and unlayered CSS beats any layer. An app rule written without a layer therefore overrides the theme whatever its specificity. Import an app stylesheet that should lose to the theme with `@import "./x.css" layer(components);`.

### Classes

Element rules (`body`, `a`, `:focus-visible`, `::placeholder`) sit in `@layer base`. Component classes sit in `@layer components`. Tailwind utilities override both.

| Area     | Classes                                                                                                                                                                                                                                                                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page     | `.page`, `.sr-only`                                                                                                                                                                                                                                                                                                                                                                           |
| Site     | `.site-header`, `.site-header__bar`, `__wordmark`, `__subtitle`, `__nav`, `__toggle`, `.site-footer`                                                                                                                                                                                                                                                                                          |
| Form     | `.part-header`, `__label`, `__title`; `.field`, `__label`, `__hint`, `__error`, `__link`; `.field-readout`; `.line-row`, `__number`, `__value`                                                                                                                                                                                                                                                |
| Table    | `.ledger-table` with `.num` cells, `aria-current="true"` on the highlighted row, `.ledger-table__sub` for a line under a figure. Cells in a `tfoot` form a total row, with a heavy rule above. Add `.ledger-table--stack` and a `data-label` on each cell to show one card per row below 40rem.                                                                                               |
| Controls | `.button` (tinted on hover, pressed in while clicked or `aria-pressed="true"`), `.toggle` (a `.button` label around a visually hidden checkbox or radio, pressed in while checked), `.button--quiet`, `.help-term`, `.help-button`, `.help-icon`, `.field__row`, `.popover`, `__hint`, `__close`, `.dialog`, `__title`, `__actions`, `.dialog--regions` with `__header`, `__body`, `__footer` |
| Result   | `.stamp`, `.stamp--pass`, `--fail`, `--note`, `__icon`, `__margin`                                                                                                                                                                                                                                                                                                                            |
| Docs     | `.doc-section`, `.doc-table`, `.citation`, `.quote`                                                                                                                                                                                                                                                                                                                                           |

Inputs and selects inside a `.field` take the form styling from the cell. A checkbox that is a direct child of a `.field` sits beside its label.

### Help text

Pick the lightest tier that fits.

1. **A short fact needed to fill the field:** a `hint` under the input. It is always visible, and nothing has to be found.
2. **A longer or optional explanation:** a button that opens a popover, and closes on Escape or a click elsewhere. Beside a field label, use the `.help-button` icon, which `Field` renders for `help`. For a column header or a word in a sentence, use a `.help-term` button, which has a dashed underline. When the whole card is the button, show a `.help-icon` (the same icon, decorative, with `aria-hidden`) inside it.
3. **Further reading:** a "More" link to the docs, inside the hint or the popover. A link is the one help element that takes you elsewhere.

Every enabled `<button>` shows the pointer, from one base rule, as links do. The theme does not use `cursor: help`: it signals a hover-only preview, and nothing here opens on hover alone.

### React components

```tsx
import { CopyButton, Field, FieldGroup, LineRow, PartHeader, ResultStamp, SiteHeader, ThemeToggle } from 'ledger-kit';
```

| Component         | Props                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PartHeader`      | `part: string`, `title: string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `CopyButton`      | `label`, `copied`, `onClick`. Reads "Copied" in place of the label while `copied`, and stays the same width.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `Field`           | `label`, `hint?`, `help?`, `error?`, `children: (control) => ReactNode`. Spread `control` onto the input. It carries `id`, `aria-describedby`, and `aria-invalid`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `FieldGroup`      | `hint?`, `children: (hintId) => ReactNode`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `LineRow`         | `number`, `label`, `value`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `Modal`           | `open`, `onClose`, `labelledBy?`, `className?`, `header?`, `footer?`, `children`. A native `<dialog>` opened with `showModal()`: Esc closes it, a backdrop click does not, and page scroll is locked while it is open. A `header` or `footer` pins that region and scrolls only the body. `useModalContainer()` returns the dialog element, so a child can portal a dropdown into it instead of the inert `document.body`.                                                                                                                                                                                                                               |
| `ScenarioManager` | `current`, `store`, `selectedName`, `onSelectedNameChange`, `onLoad`, `noun?`. Saved scenarios of any object type: a name field, a list with Update, Rename and Delete, and the confirmations in a `Modal`. `noun` is what the confirmations call the values (default "form").                                                                                                                                                                                                                                                                                                                                                                           |
| `SavedScenarios`  | The list on its own, for an app that handles the actions itself: `scenarios`, `selectedName`, `onSave`, `onLoad`, `onDelete`, `onRename`, `onUpdate`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `NumberInput`     | `value: number \| null`, `onValue`, `decimals?` (default 0), `allowNegative?`, `allowBlank?`, `prefix?`, `suffix?`, plus any input attribute. A text box that holds only a number: letters are ignored, digits after the point stop at `decimals`, a minus needs `allowNegative`, and a pasted `$85,000` reads as 85000. Shows the number pad on a phone (the full keyboard with `allowNegative`, since iOS's number pad has no minus). `prefix` and `suffix` such as `$` and `%` sit inside the box and are not part of the value. With neither it renders a bare `<input>`, with no wrapper and no class, so it takes the styling of its surroundings. |
| `ResultStamp`     | `tone: 'pass' \| 'fail' \| 'note'`, `word`, `icon?`, `margin?`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `SiteHeader`      | `heading`, `subtitle?`, `children?` rendered as the nav                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `ThemeToggle`     | none                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

`help` is a longer explanation. A `.help-button` (an info icon, named "About <label>") follows the label and opens it in a popover below on click, Enter, or Space. Escape or a click elsewhere closes it. Hovering the label or focusing the control does not open it. The popover is also in `aria-describedby`.

A `Field` whose control is a checkbox is a toggle button: the label is the button and presses in while checked, and the checkbox stays in the page, transparent over it. For a control with a button beside it, such as a number box with a "Max rate" button or a "New hire?" toggle, wrap the two in `.field__row`: the first child takes the remaining width. Use `.button` for an action and `.button.toggle` around a checkbox for a state.

The components import nothing from an app. Content comes in through props.

`ScenarioManager` persists through a store you create once at module level:

```tsx
const scenarioStore = localScenarioStore<FormState>({
  key: 'my-app:saved:v1', // include the app name: apps on one origin share localStorage
  encode: encodeForm, // optional: what to store for one scenario
  decode: (stored) => (typeof stored === 'string' ? decodeForm(stored) : null), // null drops the entry
});
```

The pure helpers behind it (`saveScenario`, `removeScenario`, `renameScenario`, `hasScenario`, `scenarioNames`, `normalizeName`) are exported too.

`sanitizeNumberText` and `parseNumberText`, the rules behind `NumberInput`, are exported for an app that keeps its own state.

`ledger-kit` also exports `THEME_KEY`, `currentTheme`, `applyTheme`, `readStoredTheme`, `storeTheme`, and `ledger-kit/contrast` holds the WCAG helpers the contrast test uses.

For these wired together, see [docs/recipes.md](docs/recipes.md): saved scenarios beside a form, a number box over text state, and a confirmation dialog.

### What stays in the app

These came from adp-worksheet and are specific to its screens, so they are not here: `.cohort-table`, `.bar--*`, `.chart*`, `.deferral-cell`, `.preset-menu`, `.check-row`, `.margin-note*`, `.tabs`, `.booklet`, `.toc`, `.worksheet`, `.field-grid*`, `.ledger-ratio`, `.ledger-status`, `.share`, `.inline-check`, `.cell-label`, `.derived`, and the `.fail-zone` forced-colors rule. Each is tied to one app's domain (a cohort table, a limit curve, a docs booklet) or to a layout that app owns.

Chart colors are app-specific as well. Check any new chart color against both paper tones.

## Tooling

The Node standard the apps share. Every piece is a subpath export, and the dev tools it drives (Playwright, vitest, oxlint) are the app's own dependencies.

| Export or command                                                   | What it gives an app                                                                    |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `ledger-kit/kit/csp`                                                | `contentSecurityPolicy()`, the build-only CSP meta plugin                               |
| `ledger-kit/kit/vitest`                                             | `vitestProjects({ setupFile })`, the node and jsdom projects                            |
| `ledger-kit/kit/prettier`, `kit/oxlintrc`, `kit/tsconfig.base.json` | Shared formatter, linter, and TypeScript settings to extend                             |
| `ledger-kit/kit/playwright`                                         | `playwrightConfig()`, the no-outside-request and CSP check, the reduced-motion axe scan |
| `ledger-kit/kit/visual`                                             | Before-and-after screenshot pages for `npm run visual`                                  |
| `npx ledger-kit sync` / `check`                                     | Writes, or verifies, the exact-copy files and the managed block in `CLAUDE.md`          |
| `npx ledger-kit new <name>`                                         | Scaffolds an app that passes `npm run all`                                              |

The reusable workflows are `.github/workflows/app-ci.yml`, `app-deploy.yml`, and `app-dependency-report.yml`. `kit/callers/` holds the caller each app copies, pinned to `@v2`. A caller job named `ci` makes the required checks `ci / test` and `ci / e2e`.

## Development

```sh
npm run check         # format:check, lint, typecheck, and test together
npm test              # contrast, theme-init, plugin, CSS, scaffold, and component tests
npm run lint
npm run typecheck
npm run format:check
npm run e2e           # Playwright suite on a fixture page
npm run e2e:a11y      # axe scan; informational in CI
npm run visual        # compare fixture screenshots; run npm run visual:update first to capture the baseline
```
