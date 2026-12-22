# 003 Sentry

Status: To do
Needs: 001, 002
ADRs: 0002, 0011

## Goal

When the payments page fails for someone, the owner sees the fault, its cause and its release in Sentry, with no
customer data.

## Context

- Where: new `src/observability/logger.ts`; new `src/observability/sentry-sink.ts` and its test; `src/main.tsx` (choose the sink); `src/vite-env.d.ts`;
  `vercel.json` (CSP); `package.json`
- Pattern to copy: `src/observability/logger.ts` at commit `f643e2c` (local branch `backup/before-clean`), with `LogSink` and `setLogSink`
- Evidence: `docs/observability.md` lists the events and what never to send.
- Evidence: the owner's Sentry project is a React project in the EU region. Its host for the CSP is `o4512646215368704.ingest.de.sentry.io`.
  The DSN itself is only in Vercel, as `VITE_SENTRY_DSN`.
- Decisions already made:
  - Tracing is on (`browserTracingIntegration`), because it measures Web Vitals. Logging, replay and custom metrics are off.
  - On React 19, `Sentry.reactErrorHandler()` goes to `createRoot`, through `sentry-sink.ts`.
  - This task adds the logger and the sink. Task 005 adds the payments client that emits the events.
  - Sentry with `@sentry/react` (ADR 0002). Only `sentry-sink.ts` imports it. All other code calls `logger.ts`.
  - Sentry starts only when the build has `VITE_SENTRY_DSN`. Without it, development logs to the console, and other builds log nothing.
  - A failed request (`payments.request_failed`, or `payments.response` with `resultKind: "error"`) becomes a Sentry error.
    Other events become breadcrumbs, the short history that Sentry shows with an error.
  - A 404 is not an error (ADR 0011).
  - Session replay is off, and Sentry sends no default personal data.
  - The search term is removed from each URL before it is sent: events, breadcrumbs and traces (ADR 0002, ADR 0004).
  - The Sentry SDK measures Web Vitals. `web-vitals` is not added.
  - Each event carries the git SHA as its release.

## Constraints

- Must: tests use a fake transport. They never call the real Sentry
- Ask first: install `@sentry/react`; each push and deploy
- Owner only: create the Sentry account and project; add `VITE_SENTRY_DSN` to Vercel
- Never: send a customer name, address, description, search term or response body; commit a DSN or a token

## Definition of Done

- [ ] D1 With no DSN, Sentry does not start, and nothing is sent (unit)
- [ ] D2 The log event of a 500 and of a network failure each send one Sentry error with `requestId` (unit, fake transport)
- [ ] D3 The log event of a 404 sends no Sentry error (unit, fake transport)
- [ ] D4 A page URL and a request URL with `?search=pay_134_1` leave the browser with no search term (unit, fake transport)
- [ ] D5 No sent event has a customer name, address or description (unit, fake transport)
- [ ] D6 Each event has the release, and session replay is off (unit)
- [ ] D7 The CSP allows only the project's Sentry address in addition to `'self'`, and the console has no CSP error (browser)
- [ ] D8 A test error from the preview deployment appears in Sentry with the correct release (manual)
- [ ] D9 The report gives the bundle size before and after
- [ ] D10 `docs/observability.md` and the `release-checklist` skill agree with the result
- [ ] D11 Typecheck, lint, format check and `npm run test:ci` pass, and CI is green

## Verification

1. `npx vitest run src/observability` → all tests pass
2. `npm run build` with and without `VITE_SENTRY_DSN` → note both bundle sizes
3. On the preview deployment, send one test event through the logger → one error in Sentry. Remove the test code after
4. Read that error in Sentry → no customer data, and the correct release

## Out of scope

- The error boundary and `ui.render_error` (task 009)
- Alerts, dashboards, source map upload and an uptime check (`docs/production-strategy.md`)

## Report

- What changed and why; files; each command with output; a screenshot of the Sentry error; open questions
