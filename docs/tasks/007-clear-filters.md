# 007 Clear filters

Status: Done
Needs: 006
ADRs: 0003, 0005

## Goal

A user who has searched can go back to the full list with one click.

## Context

- Where: `PaymentFilters/index.tsx`, `use-filters.ts`
- Pattern to copy: the **Search** button in `PaymentFilters/index.tsx`
- Contract: `docs/challenge.md` step 3; `src/App.test.tsx` "Step 3"; `npm run test:step3`; screenshot `docs/wireframes/clear_filters.png`
- Evidence: the test searches `pay_134_1`, clicks the button named `I18N.CLEAR_FILTERS`, and expects the input value `""`.
- Decisions already made:
  - The button shows only while a filter is active: a submitted search or a currency (`docs/challenge.md`).
  - Typed but not submitted text is not an active filter (screenshot `search_by_payment_id_with_search.png` has text and no button).
  - Clear resets the draft, the submitted search, the currency (once task 010 exists), and the page to 1.
  - After the click, focus moves to the search input, because the button disappears.

## Constraints

- Must: one `clearFilters()` in `use-filters.ts`; strings from `I18N`
- Ask first: any new dependency
- Never: edit contract files

## Definition of Done

- [x] D1 After a search, **Clear Filters** is visible; clicking it empties the input (RTL + contract)
- [x] D2 Before any filter, the button is not in the document (RTL)
- [x] D3 After the click, the full list shows on page 1, and focus is on the search input (RTL)
- [x] D9 After the click, the URL has no filter params (RTL)
- [x] D4 Clear also works from an error state (S8 in docs/ux-scenarios.md) (RTL, after task 008)
- [x] D5 keyboard and screen reader work (axe clean, WCAG 2.2 AA)
- [x] D6 `npm run test:step1` to `test:step3` pass
- [x] D7 tests cover each item; `npm run check` passes
- [x] D8 the commit is on the current branch. Nobody pushes
- [x] D10 `npm run test:ci` also runs step 3: change its last part to `-t "Step [1-3]:"`
- [x] D11 The `test.fixme` mark is gone from `e2e/step3-clear.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

- Run: `npm run check`, `npm run test:step3`, `npm run test:e2e -- step3-clear` - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- The currency reset (added in 010)

## Report

- What changed and why; files; each command with output; screenshots; open questions
