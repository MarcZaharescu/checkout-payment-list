# 006 Search by payment ID

Status: Done
Needs: 005
ADRs: 0003, 0004, 0005, 0010

## Goal

An operations user types a payment ID and presses **Search** or Enter, and the table shows the matching
payments.

## Context

- Where: new `src/features/payments/components/PaymentFilters/index.tsx`, new `src/features/payments/lib/use-filters.ts`, `PaymentsPage.tsx`
- Pattern to copy: `PaymentsTable/index.tsx` from task 005
- Contract: `docs/challenge.md` step 2; `src/App.test.tsx` "Step 2"; `npm run test:step2`; screenshots `docs/wireframes/search_by_payment_id.png`, `docs/wireframes/search_by_payment_id_with_search.png`
- Evidence: the test finds the input by placeholder `I18N.SEARCH_PLACEHOLDER` or role `searchbox` named `I18N.SEARCH_LABEL`, and the button by role `button` named `I18N.SEARCH_BUTTON`.
- Decisions already made:
  - The input holds a draft. Only submit (button or Enter) sends `search` (docs/architecture.md).
  - `<form role="search">`, `<input type="search" aria-label={I18N.SEARCH_LABEL}>`.
  - Submit resets the page to 1.
  - The submitted search and the page live in the URL (ADR 0004). `useFilters` parses, validates and writes them.
  - The search term is trimmed. An empty term sends no `search` param.

## Constraints

- Must: strings from `I18N`; filter state only in `use-filters.ts`
- Ask first: any new dependency
- Never: edit contract files; log the raw search term (docs/observability.md)

## Definition of Done

- [x] D1 Typing `pay_134_1` and clicking **Search** shows the row `pay_134_1` (RTL + contract)
- [x] D2 Enter in the input submits too (RTL)
- [x] D3 Typing without submit sends no request (RTL, request counter in an MSW listener)
- [x] D4 The request has `search=pay_134_1&page=1&pageSize=5` (unit, `toQueryParams`)
- [x] D5 A submit emits `ui.filter_changed` with `action: "search"` and no term value (unit)
- [x] D10 Opening `/?search=pay_134_1` shows that row and fills the input; back after a search restores the earlier list and input (RTL)
- [x] D11 Invalid `page` or a `search` over 100 characters falls back as in ADR 0004 (unit)
- [x] D6 keyboard and screen reader work (axe clean, WCAG 2.2 AA)
- [x] D7 `npm run test:step1` and `npm run test:step2` pass
- [x] D8 tests cover each item; `npm run check` passes
- [x] D9 the commit is on the current branch. Nobody pushes
- [x] D12 `npm run test:ci` also runs step 2: change its last part to `-t "Step [1-2]:"`
- [x] D14 `payments.request` also has `hasSearch`, never the term (unit)
- [x] D13 The `test.fixme` mark is gone from `e2e/step2-search.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

- Run: `npm run check`, `npm run test:step2`, `npm run test:e2e -- step2-search` - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- Clear Filters (007), error states (008, 009), currency (010)
- Search as you type, debounce

## Report

- What changed and why; files; each command with output; screenshots; open questions
