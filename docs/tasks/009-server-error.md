# 009 Server error

Status: To do
Needs: 008
ADRs: 0002, 0003, 0005, 0011

## Goal

When the server fails, the user sees a clear message, the failure is reported, and the page keeps working.

## Context

- Where: `payments-client.ts`, `MessageBox/index.tsx`, new `src/observability/ErrorBoundary.tsx`, `src/App.tsx` or `PaymentsPage.tsx`
- Pattern to copy: the not-found path from task 008
- Contract: README step 5; `src/App.test.tsx` "Step 5"; `npm run test:step5`; screenshot `docs/wireframes/internal_server_error.png`
- Evidence: `search=pay_500` returns 500. `search=401` returns 401. `retry: false` in `src/App.tsx`.
- To decide: after an error, **Search** with the same term sends no request, because the query key is the same.
  Proposal: call `refetch()` when the submitted term did not change.
- Decisions already made:
  - 500 → `I18N.INTERNAL_SERVER_ERROR`. 401, other statuses, a network error, or a body that is not JSON → `I18N.SOMETHING_WENT_WRONG`.
  - An `ErrorBoundary` around the feature shows `I18N.SOMETHING_WENT_WRONG` and emits `ui.render_error`.
  - Failed requests emit `payments.response` with `resultKind: "error"`, and `status: null` if no response arrived (docs/observability.md).

## Constraints

- Must: one place for status mapping; events through `logger.ts`
- Ask first: any new dependency (task 003 adds the Sentry sink)
- Never: edit contract files; put a stack trace in the UI

## Definition of Done

- [ ] D1 Search `pay_500` → "Internal server error. Please try again later." (RTL + contract)
- [ ] D2 Search `401` → "Something went wrong!" (RTL)
- [ ] D3 A network error (`server.use` with `HttpResponse.error()`) → "Something went wrong!" (unit + RTL)
- [ ] D4 A 200 with a body that is not JSON → `error` (unit)
- [ ] D5 A component that throws inside the boundary shows "Something went wrong!" and emits `ui.render_error` (RTL)
- [ ] D6 A 500 emits `payments.response` with `status: 500`, `resultKind: "error"` (unit, memory sink)
- [ ] D7 keyboard and screen reader work (axe clean, WCAG 2.2 AA)
- [ ] D8 `npm run test:step1` to `test:step5` pass
- [ ] D9 tests cover each item; `npm run check` passes
- [ ] D10 the commit is on the current branch. Nobody pushes
- [ ] D11 `npm run test:ci` also runs step 5: change its last part to `-t "Step [1-5]:"`
- [ ] D12 The `test.fixme` mark is gone from `e2e/step5-server-error.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

- Run: `npm run check`, `npm run test:step5`, `npm run test:e2e -- step5-server-error` - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- A retry button (ask the owner if wanted)
- A vendor sink for the logger

## Report

- What changed and why; files; each command with output; screenshots; open questions
