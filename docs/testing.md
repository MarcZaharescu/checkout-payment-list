# Testing

This page says why the tests are shaped as they are. The rules for writing them are in
`.claude/skills/frontend-test-strategy/SKILL.md`.

## Two kinds of tests, two owners

The starter owns `src/App.test.tsx`. It has one `describe` block for each step, and
`npm run test:step1` to `test:step8` run them. These tests are the contract. They are also thin. For
example, step 8 checks only that **◀ Previous** is disabled on page 1. It never clicks **Next ▶**.

We own every other test. They cover what a payments user would notice and the contract misses:

| Gap in the contract tests                                    | Our test                                          |
| ------------------------------------------------------------ | ------------------------------------------------- |
| Step 8 never moves to page 2 or to the last page             | RTL: Next → "Page 2", other rows; Next disabled on page 16 |
| Step 7 never checks the request params                       | client unit test: both `search` and `currency` in the URL |
| Step 6 checks that "USD" appears, not that only USD appears  | RTL: every Currency cell is USD                   |
| Step 3 checks the input only, not the currency or the page   | RTL: Clear resets currency and goes to page 1     |
| No test of the loading state                                 | RTL with a slow handler: `aria-busy`, then rows   |
| No test of a network error or a 401                          | client unit test with `server.use()`              |
| No test of the amount format beyond the screenshot           | unit: `formatAmount(1234.5)` → `1234.50`          |
| Dates depend on the machine time zone                        | unit test with a fixed `TZ` (see below)           |

## Layers

| Layer       | Tool                 | What it proves                                   | Speed     |
| ----------- | -------------------- | ------------------------------------------------ | --------- |
| Unit        | Vitest               | formatters, query builder, page math, client status mapping | ms each |
| Integration | Vitest + RTL + MSW   | each component tree in each state, as a user sees it | < 1 s each |
| Contract    | `src/App.test.tsx`   | the acceptance criteria of the starter          | about 3 s in all |
| E2E + a11y  | Playwright + axe (ADR 0007) | real browser, 375 and 1280 px, WCAG 2.2 AA  | seconds each |

The pyramid is wide at the bottom on purpose. The logic that can break quietly (formats, page math,
status mapping) sits in pure functions with fast tests. The components stay thin.

The browser tests are in `e2e/`, one spec for each step. A step that is not built is marked `test.fixme`. Vitest does
not run them.

The page tests are split by topic: `PaymentsPage.<topic>.test.tsx`. Shared helpers are in `src/test-utils/`:

- `setup.ts` loads the jest-dom matchers for each test file.
- `setupMockServer()` starts MSW, `captureLogsPerTest()` collects the log events, and `createQueryWrapper()` gives an empty cache.
- `payments-page.tsx` opens the page at a URL and finds its parts, like `e2e/payments-page.ts`.

## Principles

- Test behaviour, not implementation. Assert text, roles, and the disabled state. Never assert hook state
  or class names.
- Mock HTTP, not modules. MSW answers at the network boundary, so the real client code runs in each test.
- One behaviour, two transports. The browser and the tests share `src/mocks/handlers.ts`.
- Tests first. A task writes its failing tests, commits them, and locks them with `npm run tests:lock`.
  The PreToolUse hook then blocks edits to test files until the owner unlocks.

## Time zone

The test helper `formattedDate` formats in local time. So does the app. Both agree on any machine. A
unit test of `formatDate` must not depend on the machine, so it sets `process.env.TZ` (for example
`Europe/London`) before the first `Date` call, or tests with a value whose local form is known.

## Gates

| Command                        | Runs                                         | When                          |
| ------------------------------ | -------------------------------------------- | ----------------------------- |
| `npm run check`                | `tsc -b`, `eslint .`, `vitest run`           | before each commit; the task runner's gate |
| `npm run test:stepN`           | one contract step                            | in each task                  |
| `npm run test:coverage`        | Vitest with v8 coverage                      | in review                     |
| `node scripts/check-test-integrity.mjs main` | fails if a test file lost assertions or gained `.only`/`.skip` | in review |
| `npm run test:e2e`             | the built app in Chromium at 375 and 1280 px, with axe and console checks | S8 of each task, and CI (ADR 0007) |

`npm test` runs `npm install` first (starter script). Use `npx vitest run` in loops.

## Baseline on 22 December 2026

On the untouched starter: 11 of 11 step tests fail, `npm run lint` reports 7 errors and 1 warning, and
`npm run typecheck` reports 2 errors (unused `React` imports). Task 005 makes `npm run check` pass.
