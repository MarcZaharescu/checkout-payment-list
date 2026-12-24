# 005 Payment list table

Status: In progress
Needs: 004
ADRs: 0002, 0003, 0005, 0006, 0007, 0011

## Goal

An operations user opens the page and sees the first five payments in a table, with readable amounts,
dates and statuses. Tests in a real browser prove it on a phone and on a desktop.

## Context

- Where, existing code to start from. It is uncommitted, and commit `f643e2c` (local branch `backup/before-clean`) has the same version.
  Task 003 can have changed `logger.ts` and `main.tsx`: keep its changes. Compare it with the Definition of Done and correct the gaps:
  - `src/types/payment.ts`, `src/features/payments/pages/PaymentsPage.tsx`, `src/observability/logger.ts`, `src/main.tsx` (log sink)
  - `src/features/payments/`: `config.ts`, `api/payments-client.ts`, `api/use-payments.ts`, `lib/format.ts`,
    `lib/query.ts`, `components/PaymentsTable/index.tsx`, `components/StatusBadge/index.tsx`, `components/Spinner/index.tsx`
  - Tests: `PaymentsPage.test.tsx`, and the `*.test.ts(x)` files next to the code above
- Where, still to change: the browser test `e2e/step1-list.spec.ts` (task 004 creates it)
- Not part of this task: the search code. It is not in the working tree. Task 006 adds it.
- Pattern to copy: none for the feature. For the e2e checks, the shared helpers in `e2e/` (task 004).
- Contract: `src/App.test.tsx` "Step 1"; `npm run test:step1`; screenshot `docs/wireframes/payments_page.png`
- Evidence: the contract test asserts 6 rows (1 header + 5) and the six `I18N.TABLE_HEADER_*` texts.
- Decisions already made:
  - The client always sends `page=1&pageSize=5` on load (the mock defaults to 10 rows).
  - Show the payments in the order of the API (the mock does not sort by date).
  - Amount: `amount.toFixed(2)`, no symbol. Date: date-fns `dd/MM/yyyy, HH:mm:ss`, local time (same as the contract test's helper).
  - `clientId` is not in the type (no mock record has it, and the app does not use it). `status` is the union `PaymentStatus`; `StatusBadge` shows an unknown status in grey, so a new one does not break the list.
  - `refunded` is neutral grey (a refund is not a failure).
  - Tailwind only (ADR 0005). `src/components/components.tsx`, `styled-components` and its types stay removed.
  - With `styled-components` gone, remove the `sha256-47DEQ...` value from `style-src` in `vercel.json`. Only that library needs it.
  - The e2e tests extend `e2e/step1-list.spec.ts` (ADR 0007). Task 004 makes the setup.

## Constraints

- Must: strings from `I18N`; styling per ADR 0005; state per ADR 0003; types from `src/types/payment.ts`
- Ask first: any new dependency; deleting a file
- Never: edit `src/App.test.tsx`, `src/constants/*.ts` or `src/mocks/**`; edit tests after the lock; pass an
  `AbortSignal` to `fetch` (it fails in jsdom)

## Definition of Done

Behaviour:

- [x] D1 On load, the client requests `page=1&pageSize=5`, and the table shows 5 rows (unit, RTL + MSW, contract)
- [x] D2 Columns in order: Payment ID, Date, Amount, Customer, Currency, Status, with `I18N` headers (RTL)
- [x] D3 `formatAmount(250)` → `250.00`; `formatDate` gives `dd/MM/yyyy, HH:mm:ss` (unit)
- [x] D4 The status badge shows its text; `refunded` is grey and an unknown status still shows (RTL)
- [x] D5 While the first request waits, the table region has `aria-busy="true"` and a spinner (RTL + MSW, slow handler)
- [x] D6 A missing customer or currency shows `I18N.EMPTY_CUSTOMER` or `I18N.EMPTY_CURRENCY` (RTL)
- [x] D7 Each request emits `payments.request` and `payments.response` with one `requestId`; no customer data in any event (unit, memory sink)

E2E, `e2e/step1-list.spec.ts`, in Chromium at 375 px and 1280 px:

- [x] D8 The browser sends `GET /api/payments` with `page=1` and `pageSize=5`
- [x] D9 The table has 5 rows, and the six headers are in the order of D2
- [x] D10 Each amount matches `^\d+\.\d{2}$`, each date matches `^\d{2}/\d{2}/\d{4}, \d{2}:\d{2}:\d{2}$`, and each status cell has text
- [x] D11 At 375 px the page has no horizontal scroll. The table scrolls in its own container, which takes keyboard focus
- [x] D12 axe finds zero WCAG 2.2 AA violations; each header is `<th scope="col">`; the browser console has no errors

Gates:

- [x] D13 All unit, integration, contract and e2e tests of this task pass
- [x] D14 Typecheck, lint and format check pass. In `npm run check`, only step tests of later tasks fail
- [ ] D15 The code stays uncommitted until the owner reviews it. Nobody pushes
- [x] D16 `npm run test:ci` also runs the contract test: add `&& vitest run -t "Step 1:"` to the script
- [x] D17 The `test.fixme` mark is gone from `e2e/step1-list.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

1. Unit and integration: `npx vitest run src/features src/observability` → all tests pass
2. Contract: `npx vitest run -t "Step 1:"` → the Step 1 test passes
3. E2E: `npm run test:e2e -- step1-list` → passes at 375 px and 1280 px
4. Static: `npm run typecheck`, `npm run lint`, `npm run format:check` → no errors
5. All gates: `npm run check` → only step tests of later tasks fail. List each failure

- The task is not complete if a command in 1 to 4 fails or does not run.
- Prove that the new e2e checks work: break one format locally, see `step1-list` fail, then restore it.
- If a test seems wrong, stop and tell me.

## Out of scope

- Search, clear, error messages, currency filter, combined filters, pagination (tasks 006 to 012)
- The error boundary (task 009)
- Firefox and WebKit runs

## Report

- What changed and why; files; the output of all five commands; screenshots; open questions
