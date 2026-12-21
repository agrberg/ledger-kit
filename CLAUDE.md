# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

The shared toolkit for the ledger financial apps (`agrberg/ledger-kit`), public. It holds the paper-and-ink theme (design tokens, plain CSS, a few React components), the Node tooling the apps share (configs, Playwright and screenshot helpers, reusable workflows), and `ledger-kit new`, `sync`, and `check`, which start an app and keep its shared files in step. Tax figures and the tax engine live in `agrberg/ledger-tax`, not here. Apps install the kit from a git tag and compile the source themselves. There is no build step.

## Repository is public

- Use invented figures only. Do not add an employer name, a person's name, or any real pay or tax figure to any file, commit message, or issue.
- Commit with the noreply email. Check `git config user.email` first.

## Commands

```bash
npm ci
npm test               # all vitest tests
npm run check          # format:check, lint, typecheck, and test together
npm run test:coverage  # vitest with a V8 coverage report
npm run lint           # oxlint; a warning fails like an error
npm run typecheck      # tsc --noEmit
npm run e2e            # Playwright suite; run after a CSS or component change
npm run e2e:a11y       # axe scan; informational in CI
npm run visual         # compares fixture screenshots; baselines are not committed, so run visual:update before the change
npm run format         # prettier --write
npm run format:check
```

Before you finish a change, run `npm run check`. CI runs its four steps on pull requests, plus `e2e` and the informational `e2e:a11y`.

## Conventions

- Prettier: single quotes, 120 columns. Node version is in `.tool-versions`.
- Use a git worktree under `.claude/worktrees/` (gitignored) for changes.
- Releases are git tags (`vX.Y.Z`) that apps pin in `package.json`. Bump `version` in the same commit as the tag.
- Comments explain a reason, not an action.
