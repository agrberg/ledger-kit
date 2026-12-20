## Shared standards

Managed by ledger-kit. Edit them in the ledger-kit repo, then run `npx ledger-kit sync` here.

- Before you finish, run `npm run check` (format, lint, build, test). CI adds `npm run all` (check plus both Playwright suites).
- The repository is public: use invented figures only, with no real names, pay, or tax figures in any file, commit message, or issue.
- The site makes no network request, runs no analytics, and loads no CDN font. The build adds a strict Content-Security-Policy, and an end-to-end test fails on any outside request.
- The Node version lives in `.tool-versions` and nowhere else. Docs do not name a version.
- Prettier sets the style: single quotes, 120 columns.
- Names carry the meaning. A comment explains a reason, never an action.
- Tests sit beside the source and go through its public entry points. Do not add an export only for a test.
- Shared styles and components change in ledger-kit, which is tagged. An app bumps its pin only when it needs the change.
- A change that moves code updates `ARCHITECTURE.md` in the same pull request.
