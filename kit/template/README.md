# **TITLE**

Replace this with what the app does and who it is for.

## Develop

```sh
npm ci
npm run dev        # local server
npm run check      # format, lint, build, test
npm run all        # check plus the Playwright suites
```

The Node version is pinned in `.tool-versions`. Shared config and workflows come from ledger-kit: run `npx ledger-kit sync` after upgrading it, and `npx ledger-kit check` to see drift.
