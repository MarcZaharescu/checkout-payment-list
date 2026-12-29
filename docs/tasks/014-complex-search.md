# 014 Complex search

Status: Done
Needs: 011, 012
ADRs: 0003, 0004, 0011

## Goal

An operations user finds payments by ID and currency from the search box alone, with `id:pay_12 AND currency:AUD`.

## Context

- Where: new `src/features/payments/utils/complex-query.ts` (the parser) and its test; `utils/query.ts`
  (`toQueryParams` uses the parser); `utils/filters-url.ts` (`toUrl`); new `pages/PaymentsPage.complex-search.test.tsx`
- Open first: `utils/query.ts`, `utils/filters.ts`, `utils/filters-url.ts`, `api/payments-client.ts`
- Pattern to copy: `parseCurrency` in `utils/filters.ts`; `pages/PaymentsPage.search.test.tsx`
- Contract: no challenge step covers this. Steps 1 to 8 must still pass.
- Evidence: `pay_12` is an AUD payment. No ID, status or currency in the mock data has a space, so each search with
  `AND` gives 404 today.
- Decisions already made:
  - The client parses the query. The hook, the fetch wrapper, the endpoint and the MSW worker stay the same (the API
    can already filter by both values).
  - `id:pay_12 AND currency:AUD` is sent as `search=pay_12&currency=AUD`. The page and page size do not change.
  - The parser is a separate pure function. It returns the ID and the currency, or `null` for an invalid query.
  - The only operator is `AND`, with one space on each side. Operator, field names and values ignore case, and the
    two parts can be in either order. The currency is sent in upper case (the API compares it exactly).
  - A valid query has exactly one `id` and one `currency` from `CURRENCIES`, each with a value.
  - An invalid query, or one whose currency differs from the dropdown, is sent as it was typed, with the dropdown
    currency (the API then returns 404, and never ignores part of the query).
  - `id` matches as the search does today: any part of the ID, status or currency (one behaviour for both searches).
  - The filter state keeps the typed text, so the input still shows it.
  - While the submitted search contains `AND`, in any case, the page address has no search, currency or page. A
    refresh shows the full list (the owner will handle the address separately).

## Constraints

- Must: small named functions; all user-facing text from `I18N`
- Ask first: any new dependency; any change to the API request beyond this task
- Never: edit contract files; add or change an MSW handler for the app; filter on the client; log the query text

## Definition of Done

- [x] D1 The parser accepts upper, lower and mixed case, and both orders (unit)
- [x] D2 The parser returns `null` for a missing, repeated, empty or unknown field, an unknown currency, a third part,
      and a simple search (unit)
- [x] D3 `id:pay_12 AND currency:AUD` sends `search=pay_12&currency=AUD` (unit) and shows only `pay_12` (RTL)
- [x] D4 `currency:aud and id:pay_12` shows the same row (RTL)
- [x] D5 An unknown ID, an unknown currency, and `id:pay_12 AND currency:USD` each show `I18N.PAYMENT_NOT_FOUND`, and
      the input keeps the text (RTL)
- [x] D6 With the same currency in the dropdown the row shows; with another one, `I18N.PAYMENT_NOT_FOUND` shows (RTL)
- [x] D7 The page address stays `/` after the search and on page 2 of its results (RTL)
- [x] D8 **Clear Filters** empties the input and shows the full list (RTL)
- [x] D9 A simple search sends the same request and page address as before; the existing tests pass unchanged
- [x] D10 Loading, 500, and keyboard and screen reader behaviour do not change; the existing tests for them pass
- [x] D11 The existing request events cover the new search, and no event has the query text
- [x] D12 `docs/prd.md` (F9), `docs/architecture.md` and ADR 0004 (the address exception) describe the result
- [x] D13 `npm run test:step1` to `test:step8` pass
- [x] D14 tests cover each item; `npm run check` passes
- [x] D15 the commit is on the current branch. Nobody pushes

## Verification

- Run: `npm run check`, and `npm run test:e2e` (the existing browser tests, as a regression check)
- By hand: `npm run dev`, then search for `id:pay_12 AND currency:AUD` at 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- `OR`, `NOT`, brackets, and fields other than `id` and `currency`
- The query in the page address, and links written by hand such as `/?search=id:pay_12 AND currency:AUD`
- A new placeholder, help text or error message
- New e2e tests

## Report

- What changed and why; files; each command with output; screenshots; open questions
