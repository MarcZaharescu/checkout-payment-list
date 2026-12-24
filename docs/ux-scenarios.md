# UX scenarios

Each scenario names its start state, the user's actions, and what the user must see. The test column
names the layer that proves it. "Contract" means `src/App.test.tsx`.

| ID  | Start            | Action                                          | User sees                                                        | Test                |
| --- | ---------------- | ----------------------------------------------- | ---------------------------------------------------------------- | ------------------- |
| S1  | page opens       | none                                            | spinner, then 5 rows, headers, "Page 1", **◀ Previous** disabled | Contract 1, 8; RTL  |
| S2  | list shown       | type `pay_134_1`, click **Search**              | one row `pay_134_1`; **Clear Filters** appears                   | Contract 2; RTL     |
| S3  | list shown       | type `pay_134_1`, press Enter                   | same as S2                                                       | RTL                 |
| S4  | list shown       | type `pay_134_1`, do not submit                 | no new request; no **Clear Filters**                             | RTL                 |
| S5  | search active    | click **Clear Filters**                         | input empty, currency "Currencies", page 1, button gone          | Contract 3; RTL     |
| S6  | list shown       | search `pay_404`                                | "Payment not found."; filters keep `pay_404`; no table           | Contract 4; RTL     |
| S7  | list shown       | search `pay_500`                                | "Internal server error. Please try again later."; no table      | Contract 5; RTL     |
| S8  | S7 shown         | click **Clear Filters**                         | list comes back                                                  | RTL                 |
| S9  | list shown       | pick USD                                        | only USD rows; page 1                                            | Contract 6; RTL     |
| S10 | list shown       | search `pay_134`, then pick USD                 | request has both params; rows are `pay_134_*` and USD            | Contract 7; unit    |
| S11 | list shown       | search `pay_205`, pick EUR                      | 2 rows (as in the screenshot)                                    | RTL                 |
| S12 | page 1           | click **Next ▶**                                | "Page 2"; other rows; **◀ Previous** enabled                     | RTL; verify         |
| S13 | page 2           | click **◀ Previous**                            | "Page 1"; the first rows again                                   | RTL; verify         |
| S14 | page 16 (last)   | none                                            | 2 rows; **Next ▶** disabled                                      | RTL                 |
| S15 | page 3           | pick a currency                                 | page 1 of the filtered list                                      | RTL                 |
| S16 | list shown       | search `zzz` (no match)                         | "Payment not found." (the mock returns 404 for no match)         | RTL                 |
| S17 | list shown       | search `401`                                    | "Something went wrong!"                                          | RTL                 |
| S18 | slow network     | page loads                                      | `aria-busy` region, spinner; no layout jump                      | RTL                 |
| S19 | network down     | page loads                                      | "Something went wrong!"; filters still work                      | unit + RTL          |
| S20 | keyboard only    | Tab through the page                            | focus order: input, select, **Search**, **Clear Filters**, table, **◀ Previous**, **Next ▶**; focus visible | verify (axe) |
| S21 | screen reader    | open the page                                   | input named "Search payments", select named "Filter by currency", error read as an alert, page change announced | manual |
| S22 | 375 px phone     | open the page                                   | filter row stacks; table scrolls inside its card                 | verify              |

## Decisions

- S16: a search with no match shows "Payment not found.", because the API returns 404. "No payments found." is
  only for a page past the end. For a real API, see the contract item in `docs/production-strategy.md`.
- S3: Enter submits the search. The filters are in a `<form role="search">`.
