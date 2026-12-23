# 004 Playwright e2e test setup

Status: In progress
Needs: 001, 002
ADRs: 0007

## Goal

One command tests the complete app in a real browser, on a phone and a desktop size. The same tests run on each push,
so a later feature cannot break an earlier one without a red result.

## Context

- Where: new `playwright.config.ts`, new `e2e/` (one spec file for each step, and shared helpers); `package.json`;
  `vitest.config.ts`; `.github/workflows/ci.yml`; `.gitignore`; `.prettierignore`; `eslint.config.js`; TypeScript config;
  `.claude/skills/verify/`
- Pattern to copy: the eight journeys, the helpers and the axe tags in `.claude/skills/verify/scripts/verify.mjs`
- Evidence: `@playwright/test` and `@axe-core/playwright` are installed, but there is no Playwright config. `verify.mjs` is our own runner.
- Evidence: `vitest.config.ts` has no `exclude`, so Vitest would also run `e2e/*.spec.ts` and fail.
- Decisions already made:
  - Playwright and axe (ADR 0007), now with the Playwright test runner. It gives retries, traces and a report that our script does not have.
  - The eight journeys move to `e2e/<journey-id>.spec.ts`, for example `e2e/step1-list.spec.ts`. There is one set of browser tests.
  - Journeys of steps that are not built are marked `test.fixme`. Each feature task removes the mark of its own step.
  - Two projects in Chromium: 375 px and 1280 px.
  - The tests run against the built app: `VITE_USE_MOCKS=true npm run build`, then `npm run preview`. This is the app that is deployed, with its CSP.
  - `E2E_BASE_URL` runs the same tests against a server that already runs.
  - A shared fixture checks axe (WCAG 2.2 AA) and fails on a console error. A spec can allow the 404 or 500 that it causes.
  - `npm run test:e2e` runs the tests. `npm run verify` stays as a second name for it, because the docs and skills use it.

## Constraints

- Must: find elements by role and accessible name; strings from `I18N`; wait for a condition, never for a fixed time
- Ask first: any new dependency; delete `verify.mjs`; each push
- Never: call a real service; edit `src/App.test.tsx`, `src/constants/*.ts` or `src/mocks/**`

## Definition of Done

- [x] D1 `npm run test:e2e` builds the app, starts it, runs the tests at both sizes, and stops the server
- [x] D2 `npm run test:e2e -- smoke` runs one spec
- [x] D3 `e2e/smoke.spec.ts` passes: the page opens and shows `I18N.APP_TITLE`
- [x] D4 The eight journeys exist and are marked `test.fixme`
- [x] D5 An axe violation fails a test, and so does a console error. Prove each one with a temporary change
- [x] D6 Each run saves a screenshot for each test. A failed test also saves a trace
- [x] D7 `npx vitest run` does not run the files in `e2e/`
- [x] D8 Typecheck, lint and format check cover `playwright.config.ts` and `e2e/`
- [ ] D9 CI runs the browser tests and keeps the report of a failed run
- [x] D10 Tasks 005 to 012 have a "D" item to remove the `test.fixme` mark of their step
- [x] D11 The `verify` skill, `docs/testing.md`, `docs/pipeline.md`, ADR 0007 and `AGENTS.md` describe the new setup
- [ ] D12 `npm run test:ci` passes, and CI is green

## Verification

1. `npm run test:e2e` → `smoke` passes at 375 px and 1280 px, and eight journeys are skipped
2. `npm run test:e2e -- smoke` → only that spec runs
3. `npx vitest run` → no file from `e2e/` in the output
4. `npm run typecheck`, `npm run lint`, `npm run format:check` → no errors
5. `gh run view <run-id>` → the browser job is green

## Out of scope

- The detailed checks of the payment list (task 005) and of the later features (tasks 006 to 012)
- Firefox and WebKit (`docs/production-strategy.md`), and visual comparison of screenshots

## Report

- What changed and why; files; each command with output; screenshots; the time of the CI run; open questions
