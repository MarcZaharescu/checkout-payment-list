# 001 Hosting on Vercel

Status: In progress
Needs: none
ADRs: 0001, 0012

## Goal

A reviewer opens the app through one private link, and the mock payments API answers there. Each push gets its own
preview, so every later task can be seen online. The payments table is not part of this task (task 005).

## Context

- Where: new `vercel.json`; `src/main.tsx` (when the mock starts); `vite.config.ts` (preview headers);
  `src/vite-env.d.ts` (type of the new setting)
- Pattern to copy: none. The headers are listed in `.claude/skills/frontend-security/SKILL.md`, "Hosting".
- Evidence: `src/main.tsx` starts the mock only when `NODE_ENV` is `development`, so a hosted build has no API.
- Evidence: the last commit fails lint, because the two types in `src/types/payment.ts` are empty.
- Decisions already made:
  - The table code stays out of this task and out of its commits. The page shows only what the starter shows.
  - Fix the starter only as much as the build, typecheck and lint need. `styled-components` stays until task 005.
  - Vercel, connected to the owner's own GitHub repo, which is the remote `github` (ADR 0001).
  - The remote `origin` is the challenge's starter repo. Never push to it.
  - The deployments are private: Vercel Authentication, scope "All Deployments". Reviewers get one Shareable Link.
  - The mock starts in development, or when the build has `VITE_USE_MOCKS=true`. It is off by default (ADR 0012).
  - `vite preview` sends the headers of `vercel.json`, so the CSP can be tested before a deploy. The headers have one source.
  - `assets/*` is cached for one year as `immutable`. `index.html` and the mock service worker file get `no-cache`.

## Constraints

- Must: no secret in a `VITE_` value, because Vite puts it in the bundle
- Ask first: each push, each deploy, each change to a Vercel setting, any new dependency
- Owner only: create the Vercel account, connect the repo, set the protection scope, create the Shareable Link
- Never: commit the table code (`src/features/`, `src/observability/`, `PaymentsPage.tsx`); push to `origin`; edit `src/mocks/**`, `src/constants/*.ts` or `src/App.test.tsx`

## Definition of Done

- [ ] D1 With `VITE_USE_MOCKS=true`, the built app answers `GET /api/payments?page=1&pageSize=5` with 5 payments in `npm run preview` (browser)
- [ ] D2 A build without the setting does not start the mock (browser)
- [ ] D3 `npm run dev` still starts the mock
- [ ] D4 `vercel.json` sends `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy` and the cache headers. The CSP
      has `default-src 'self'`, `worker-src 'self'` and `frame-ancestors 'none'`
- [ ] D5 With these headers, the page and the mock work in `npm run preview`, and the console has no CSP error (browser)
- [ ] D6 The preview deployment builds, and the Shareable Link opens it in a private window with no Vercel login
- [ ] D7 The plain deployment URL asks for a login in a private window
- [ ] D8 `docs/adr/0001-hosting.md`, `docs/pipeline.md` and the `release-checklist` skill agree with the result
- [ ] D9 Typecheck, lint, format check and our own tests pass. In `npm run check`, only step tests of later tasks fail

## Verification

1. `VITE_USE_MOCKS=true npm run build && npm run preview` → in the browser console, `fetch` of the address in D1 returns 5 payments
2. `curl -I` on the preview address → the headers of D4
3. `npm run build && npm run preview` → no mock starts
4. Open the Shareable Link at 375 px and 1280 px → the starter page, 5 payments from the `fetch` of step 1, the headers of D4 in the network panel, no console errors
5. `npm run check` → only step tests of later tasks fail. List each failure

## Out of scope

- GitHub Actions and Deployment Checks (task 002), Sentry (task 003), browser test setup (task 004)
- Docker and nginx (task 013)
- A real API, sign-in, a custom domain, and the rest of `docs/production-strategy.md`

## Report

- What changed and why; files; each command with output; the preview URL; screenshots; open questions
