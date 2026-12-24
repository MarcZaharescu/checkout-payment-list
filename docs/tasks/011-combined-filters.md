# 011 Combined search and currency

Status: Done
Needs: 010
ADRs: 0003, 0005

## Goal

A user narrows the list by payment ID and currency together, and each row matches both.

## Context

- Where: `lib/query.ts`, `use-filters.ts`; probably no new component
- Pattern to copy: the `toQueryParams` tests from task 006
- Contract: `docs/challenge.md` step 7; `src/App.test.tsx` "Step 7"; `npm run test:step7`; screenshot `docs/wireframes/filter_by_payment_id_and_currency.png`
- Evidence: the test types `pay_134`, clicks **Search**, then picks USD. The mock then returns `pay_134_1` only. `pay_205` with EUR returns `pay_205_2` and `pay_205_13`.
- Decisions already made:
  - Both params go in one request. The order of filter actions does not matter.
  - The query key (or the effect dependency) holds the whole filter object, so a change in either field refetches.

## Constraints

- Must: one filter object of one type
- Ask first: any new dependency
- Never: edit contract files; filter on the client

## Definition of Done

- [x] D1 `pay_134` + USD → the request has `search=pay_134&currency=USD` (unit or RTL with an MSW request listener)
- [x] D2 Every row matches both (RTL)
- [x] D3 Currency first, then search, gives the same result (RTL)
- [x] D4 `pay_205` + EUR shows 2 rows (RTL, as in the screenshot)
- [x] D5 A slow first response cannot replace a newer one (RTL with a delayed handler; the answer of the older request is ignored, not aborted: ADR 0003)
- [x] D6 keyboard and screen reader work (axe clean, WCAG 2.2 AA)
- [x] D7 `npm run test:step1` to `test:step7` pass
- [x] D8 tests cover each item; `npm run test:ci`, typecheck, lint and format check pass (`npm run check` needs task 012)
- [x] D9 the commit is on the current branch. Nobody pushes
- [x] D10 `npm run test:ci` also runs step 7: change its last part to `-t "Step [1-7]:"`
- [x] D11 The `test.fixme` mark is gone from `e2e/step7-combined.spec.ts`, and the spec passes at both sizes (e2e)

## Verification

- Run: `npm run check`, `npm run test:step7`, `npm run test:e2e -- step7-combined` - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

- Search by customer name (the mock does not support it)

## Report

- What changed and why; files; each command with output; screenshots; open questions
