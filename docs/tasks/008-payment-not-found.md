# 008 Payment not found

Status: Done
Needs: 007
ADRs: 0003, 0005, 0011

## Goal

A user who searches for an ID that does not exist sees "Payment not found." and can fix the search.

## Context

- Where: `payments-client.ts`, new `src/features/payments/components/MessageBox/index.tsx`, `PaymentsPage.tsx`
- Pattern to copy: the error box values in `docs/design.md`; Tailwind as in task 005
- Contract: `docs/challenge.md` step 4; `src/App.test.tsx` "Step 4"; `npm run test:step4`; screenshot `docs/wireframes/payment_not_found.png`
- Evidence: `search=pay_404` returns 404. Any search with no match also returns 404 (docs/architecture.md, "Mock API facts").
- Decisions already made:
  - The client throws a `PaymentsError` with status 404 (changed in task 009). The view shows `I18N.PAYMENT_NOT_FOUND` in place of the table and pagination.
  - The message box has `role="alert"`.
  - The filter row stays, with the user's input.

## Constraints

- Must: status mapping only in `payments-client.ts`
- Ask first: any new dependency
- Never: edit contract files; show the server's `message` field

## Definition of Done

- [x] D1 Search `pay_404` → "Payment not found." (RTL + contract)
- [x] D2 Search `zzz` (no match) → "Payment not found." (RTL)
- [x] D3 The table and pagination are not shown; the input keeps `pay_404` (RTL)
- [x] D4 The client throws for a 404 with its status (unit)
- [x] D5 keyboard and screen reader work (axe clean, WCAG 2.2 AA); the message is announced
- [x] D6 `npm run test:step1` to `test:step4` pass
- [x] D7 tests cover each item; `npm run check` passes
- [x] D8 the commit is on the current branch. Nobody pushes
- [x] D9 `npm run test:ci` also runs step 4: change its last part to `-t "Step [1-4]:"`
- [x] D10 The `test.fixme` mark is gone from `e2e/step4-not-found.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

- Run: `npm run check`, `npm run test:step4`, `npm run test:e2e -- step4-not-found` - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- 500 and other errors (009)

## Report

- What changed and why; files; each command with output; screenshots; open questions
