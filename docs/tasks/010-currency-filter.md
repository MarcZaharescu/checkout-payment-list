# 010 Currency filter

Status: In progress
Needs: 009
ADRs: 0003, 0004, 0005

## Goal

A finance user picks a currency and sees only the payments in that currency.

## Context

- Where: `CurrencySelect/index.tsx`, `PaymentFilters/index.tsx`, `use-filters.ts`, `lib/query.ts`
- Pattern to copy: the search input in `PaymentFilters/index.tsx`
- Contract: README step 6; `src/App.test.tsx` "Step 6"; `npm run test:step6`; screenshot `docs/wireframes/filter_by_currency.png`
- Evidence: the test finds role `combobox` named `I18N.CURRENCY_FILTER_LABEL` and sets the value `USD` with no Search click.
- Decisions already made:
  - Options: "Currencies" (`I18N.CURRENCIES_OPTION`, value `""`), then each code in `CURRENCIES` (8 codes; docs/prd.md, open question 1).
  - A native `<select>`. The contract test changes its value directly, which a custom pop-up list does not support.
  - A change sends the request at once, with the last submitted search, and resets the page to 1.
  - **Clear Filters** also resets the currency, and shows while a currency is set.

## Constraints

- Must: the codes from `CURRENCIES`, never a copy
- Ask first: any new dependency
- Never: edit contract files

## Definition of Done

- [x] D1 The select exists with the accessible name "Filter by currency" (RTL + contract)
- [x] D2 Choosing USD shows only USD rows (RTL: every Currency cell is USD)
- [x] D3 Choosing a currency on page 3 shows page 1 (RTL)
- [x] D4 **Clear Filters** appears with a currency set and resets it to "Currencies" (RTL)
- [x] D9 Opening `/?currency=USD` selects USD; an unknown code is ignored (RTL + unit)
- [x] D5 keyboard and screen reader work (axe clean, WCAG 2.2 AA)
- [x] D6 `npm run test:step1` to `test:step6` pass
- [ ] D7 tests cover each item; `npm run check` passes
- [ ] D8 the commit is on the current branch. Nobody pushes
- [x] D10 `npm run test:ci` also runs step 6: change its last part to `-t "Step [1-6]:"`
- [x] D12 `payments.request` also has `currency` (unit)
- [x] D11 The `test.fixme` mark is gone from `e2e/step6-currency.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

- Run: `npm run check`, `npm run test:step6`, `npm run test:e2e -- step6-currency` - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- More than one currency at a time

## Report

- What changed and why; files; each command with output; screenshots; open questions
