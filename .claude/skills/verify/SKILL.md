---
name: verify
description: Launch this Vite app with the MSW mock API, drive the 8 challenge steps in a real browser, and save evidence (screenshots at 375 px and 1280 px, axe WCAG 2.2 AA results, console errors). Use to prove a UI change works (pipeline S8), to reproduce a UI bug, or whenever you are about to claim a frontend change is done.
---

# verify

PROVISIONAL. Hand-written. When this repo has a working app, run pstack
`/create-verification-skill` and merge the axe and screenshot steps below into the generated skill.

## 0. Requirement

The script needs `@playwright/test`, `@axe-core/playwright` (ADR 0007) and Chromium. If the script prints "Playwright is not installed",
that is a FAIL. Do not install them yourself. Tell the owner and quote the command that the script prints.

## 1. Launch

```bash
npm run verify                                   # starts `vite` on :3300, drives all journeys, stops
npm run verify -- --journey=step4-not-found      # one journey
VERIFY_URL=http://localhost:3000 npm run verify  # use a dev server that you already run (npm run dev → :3000)
```

The mock API is MSW in the browser. `src/main.tsx` starts it only when `NODE_ENV` is `development`, so the
script uses the Vite dev server, not `vite preview`. A hosted build has no API until
task 001 adds `VITE_USE_MOCKS` (ADR 0012).

## 2. Doctor

The script waits until `GET /` returns 200. If it does not within 60 s, it prints the server log tail and
exits 1. That is a FAIL, not "inconclusive". If port 3300 is busy, set `VERIFY_PORT`.

## 3. Drive (feature map)

| Journey id           | Steps                                                                 | Task / Done items |
| -------------------- | --------------------------------------------------------------------- | ----------------- |
| `step1-list`         | load → 5 data rows → the 6 i18n column headers                        | 005               |
| `step2-search`       | type `pay_134_1` → Search → that row                                  | 006               |
| `step3-clear`        | search → Clear Filters → input empty, Clear Filters gone              | 007               |
| `step4-not-found`    | search `pay_404` → `I18N.PAYMENT_NOT_FOUND`                           | 008               |
| `step5-server-error` | search `pay_500` → `I18N.INTERNAL_SERVER_ERROR`                       | 009               |
| `step6-currency`     | choose USD → every Currency cell is USD                               | 010               |
| `step7-combined`     | `pay_134` + USD → Search → request has both params; rows match both  | 011               |
| `step8-pagination`   | Previous disabled → Next → "Page 2", other rows → Previous → "Page 1" | 012               |

The journeys read the strings from `src/constants/i18n.ts` (Node imports the `.ts` file directly). A
journey for a step that is not built yet fails. That is expected: report it as "not built", not as a
regression.

Add a row here when you add a journey. Then add the matching function in `scripts/verify.mjs`.

## 4. Evidence

Written to `.verify/<timestamp>/` (git-ignored):

- `<journey>-375.png`, `<journey>-1280.png`: full-page screenshots; `<journey>-<width>-fail.png` on a failure
- `axe-<journey>-<width>.json`: axe results with tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`
- `summary.json`: pass/fail, violation count and browser console errors for each journey

Report each Done item with the file that proves it. Zero axe violations is required. A console error
that the change caused is a FAIL. The line "Mock Service Worker started" is an info log, not an error.

## 5. Cleanup

The script stops the server it started. It never stops a server it did not start (`VERIFY_URL`).

## Rules

- Prove it on the real app. A passing `npm run test:stepN` is not evidence for S8.
- "Inconclusive", a blank screenshot, or the wrong page is not a pass.
- Give screenshot review to a subagent that returns a short answer (owner rule).
