# 012 Pagination

Status: Done
Needs: 011
ADRs: 0003, 0004, 0005

## Goal

A user pages through all payments five at a time and always knows which page they are on.

## Context

- Where: new `src/features/payments/components/Pagination/index.tsx`, new `src/features/payments/lib/pages.ts`, `use-filters.ts`
- Pattern to copy: the pagination values in `docs/design.md`; Tailwind as in task 005
- Contract: `docs/challenge.md` step 8; `src/App.test.tsx` "Step 8"; `npm run test:step8`; screenshots `docs/wireframes/paginate_payments_page_1.png`, `docs/wireframes/paginate_payments_page_2.png`
- Evidence: the test checks buttons named `I18N.PREVIOUS_BUTTON` and `I18N.NEXT_BUTTON`, and that Previous is disabled on page 1. 77 payments → 16 pages; page 16 has 2 rows.
- Decisions already made:
  - Label: `` `${I18N.PAGE_LABEL} ${page}` `` with `aria-live="polite"`.
  - `hasNext = page * pageSize < total`. **Next ▶** is disabled on the last page.
  - The old rows stay while the next page loads (no layout jump).
  - Pagination shows only with rows (not in the not-found, error, or empty state).

## Constraints

- Must: page math in `lib/pages.ts` with unit tests
- Ask first: any new dependency
- Never: edit contract files, except the new `GO_TO_FIRST_PAGE` in `i18n.ts`, which the owner asked for; fetch all pages

## Definition of Done

- [x] D1 Both buttons exist; Previous is disabled on page 1 (RTL + contract)
- [x] D2 Next → "Page 2" and different rows; Previous enabled (RTL)
- [x] D3 Previous from page 2 → "Page 1" and the first rows again (RTL)
- [x] D4 On page 16, 2 rows show and Next is disabled (RTL)
- [x] D5 `hasNext` and `hasPrevious` for edge totals 0, 5, 6 (unit)
- [x] D6 A filter change resets to page 1 (RTL)
- [x] D11 Opening `/?page=2` shows page 2; back after **Next ▶** shows page 1 (RTL)
- [x] D12 Opening `/?page=99` shows `I18N.NO_PAYMENTS_FOUND` and a button to page 1 (RTL; changed in review, ADR 0004)
- [x] D7 keyboard and screen reader work (axe clean, WCAG 2.2 AA); the page change is announced
- [x] D8 `npm run test:step1` to `test:step8` pass
- [x] D9 tests cover each item; `npm run check` passes
- [x] D10 the commit is on the current branch. Nobody pushes
- [x] D13 CI runs `npm run check` in place of its four check steps, and the script `test:ci` is removed
- [x] D14 The `test.fixme` mark is gone from `e2e/step8-pagination.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

- Run: `npm run check`, `npm run test:step8`, `npm run test:e2e` (all journeys) - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- A page size picker, page number links, infinite scroll

## Report

- What changed and why; files; each command with output; screenshots; open questions
