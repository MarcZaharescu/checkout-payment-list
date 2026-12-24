---
name: verify
description: Run the Playwright browser tests of this Vite app against its production build with the MSW mock API, and save evidence (screenshots at 375 px and 1280 px, axe WCAG 2.2 AA results, console errors, traces of failures). Use to prove a UI change works (pipeline S8), to reproduce a UI bug, or whenever you are about to claim a frontend change is done.
---

# verify

The browser tests are in `e2e/`, with the Playwright test runner (ADR 0007). `npm run verify` is a second name for
`npm run test:e2e`. `e2e/` is its own package: install it with `npm ci --prefix e2e`.

## 1. Run

```bash
npm run test:e2e                                        # builds, starts the preview on :4300, tests, stops
npm run test:e2e -- step4-not-found                     # one spec
npm run test:e2e -- step1-list --project=phone-375      # one spec at one size
E2E_BASE_URL=http://localhost:3000 npm run test:e2e     # a server that you already run
```

The build has `VITE_USE_MOCKS=true` and the headers of `vercel.json`, so the CSP is tested too. It has no Sentry DSN.
Without `E2E_BASE_URL`, port 4300 must be free.

If Playwright says that the browser is missing, that is a FAIL. Ask the owner to run `npx playwright install chromium` in `e2e/`.

## 2. Specs

| Spec                 | Steps                                                                 | Task |
| -------------------- | --------------------------------------------------------------------- | ---- |
| `smoke`              | open the page → the app title                                         | 004  |
| `step1-list`         | load → 5 data rows → the 6 column headers in order                    | 005  |
| `step2-search`       | type `pay_134_1` → Search → that row                                  | 006  |
| `step3-clear`        | search → Clear Filters → input empty, Clear Filters gone              | 007  |
| `step4-not-found`    | search `pay_404` → `I18N.PAYMENT_NOT_FOUND`                           | 008  |
| `step5-server-error` | search `pay_500` → `I18N.INTERNAL_SERVER_ERROR`                       | 009  |
| `step6-currency`     | choose USD → every Currency cell is USD                               | 010  |
| `step7-combined`     | `pay_134` + USD → Search → request has both params; rows match both   | 011  |
| `step8-pagination`   | Previous disabled → Next → "Page 2", other rows → Previous → "Page 1" | 012  |

A step that is not built yet is marked `test.fixme`, and the run shows it as skipped. Report it as "not built". The
task that builds the step removes the mark.

## 3. Write a spec

- Import `test` and `expect` from `e2e/fixtures.ts`, not from Playwright. That `test` also fails on an axe violation
  and on a console error, at the end of each test that passes.
- A spec that causes a 404 or 500 allows only that message: `test.use({ allowedConsoleErrors: [/status of 404/] })`.
- Shared helpers are in `e2e/payments-page.ts`. Find elements by role and accessible name, with strings from `I18N`.
- Wait for a condition, never for a fixed time.

## 4. Evidence

Written to `.verify/` (git-ignored). Each run replaces the last one.

- `.verify/report/`: the HTML report. Open it with `npx playwright show-report ../.verify/report` from `e2e/`. It has the screenshot and
  the axe result of each test.
- `.verify/results/`: the screenshots, and `trace.zip` for each failed test (`npx playwright show-trace <file>` from `e2e/`).

In CI, a failed run keeps the report for 7 days: `gh run download <run-id> -n playwright-report`.

## Rules

- Prove it on the real app. A passing `npm run test:stepN` is not evidence for S8.
- "Inconclusive", a blank screenshot, or the wrong page is not a pass. A skipped test is not a pass.
- Report each Done item with the file that proves it.
- Give screenshot review to a subagent that returns a short answer (owner rule).
