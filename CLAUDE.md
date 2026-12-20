# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

A public theme package (`agrberg/ledger-theme`): design tokens, plain CSS, and a few React components. Apps install it from a git tag and compile the source themselves. There is no build step.

## Repository is public

- Use invented figures only. Do not add an employer name, a person's name, or any real pay or tax figure to any file, commit message, or issue.
- Commit with the noreply email. Check `git config user.email` first.

## Commands

```bash
npm ci
npm test               # all vitest tests
npm run test:coverage  # vitest with a V8 coverage report
npm run lint           # oxlint; a warning fails like an error
npm run typecheck      # tsc --noEmit
npm run format         # prettier --write
npm run format:check
```

Before you finish a change, run `format:check`, `lint`, `typecheck`, and `test`. CI runs the same four on pull requests.

## Conventions

- Prettier: single quotes, 120 columns. Node version is in `.tool-versions`.
- Use a git worktree under `.claude/worktrees/` (gitignored) for changes.
- Releases are git tags (`vX.Y.Z`) that apps pin in `package.json`. Bump `version` in the same commit as the tag.
- Comments explain a reason, not an action.
