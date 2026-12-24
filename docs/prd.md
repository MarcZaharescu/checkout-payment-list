# Product requirements: payment list

## Purpose

A merchant operations user opens one page and finds a payment. They see the latest payments, search by
payment ID, filter by currency, and page through the results. When a payment does not exist or the
server fails, the page says so in plain words and keeps the user's filters.

The starter is
[`cko-recruitment/payment-list-challenge-react`](https://github.com/cko-recruitment/payment-list-challenge-react).
Its README and contract tests are the requirements.

## Users and their questions

- An operations user asks: "Did payment `pay_134_1` go through?" They search by ID.
- A finance user asks: "Which payments in EUR are there?" They filter by currency.
- Both ask: "Is the list empty, or is the system down?" The page shows different messages for
  "not found" and "server error".

## Features

Each feature is one challenge step and one task. The task file holds the Definition of Done.

| ID  | Feature                         | Task                                     | Contract test            | Status  |
| --- | ------------------------------- | ---------------------------------------- | ------------------------ | ------- |
| F1  | Payment list table              | `docs/tasks/005-payment-list.md`         | `npm run test:step1`     | Planned |
| F2  | Search by payment ID            | `docs/tasks/006-search-by-id.md`         | `npm run test:step2`     | Planned |
| F3  | Clear filters                   | `docs/tasks/007-clear-filters.md`        | `npm run test:step3`     | Planned |
| F4  | Payment not found (404)         | `docs/tasks/008-payment-not-found.md`    | `npm run test:step4`     | Planned |
| F5  | Server error (500)              | `docs/tasks/009-server-error.md`         | `npm run test:step5`     | Planned |
| F6  | Currency filter                 | `docs/tasks/010-currency-filter.md`      | `npm run test:step6`     | Planned |
| F7  | Combined search and currency    | `docs/tasks/011-combined-filters.md`     | `npm run test:step7`     | Planned |
| F8  | Pagination                      | `docs/tasks/012-pagination.md`           | `npm run test:step8`     | Planned |

Setup tasks come before and after the features. They add no feature.

| Task                                     | What it adds                                | Status  |
| ---------------------------------------- | ------------------------------------------- | ------- |
| `docs/tasks/001-hosting.md`              | Private Vercel previews with mock payments  | Planned |
| `docs/tasks/002-github-actions.md`       | Checks on each push                         | Planned |
| `docs/tasks/003-sentry.md`               | Faults of the page in Sentry                | Planned |
| `docs/tasks/004-e2e-playwright-setup.md` | Browser tests with the Playwright runner    | Planned |
| `docs/tasks/013-docker.md`               | The same app as a Docker image              | Planned |

### F1 Payment list table

- On load, the page requests `page=1` and `pageSize=5` and shows 5 rows.
- Columns, in order: Payment ID, Date, Amount, Customer, Currency, Status. Headers come from `I18N`.
- The amount shows two decimals and no symbol (`250.00`). The date shows `dd/MM/yyyy, HH:mm:ss` in local time.
- The status shows as a coloured badge with its text.

### F2 Search by payment ID

- A search input with the placeholder "Enter payment ID" and an accessible name.
- The **Search** button (or Enter) sends the term as `search`. Typing alone sends nothing.
- The API matches the term anywhere in the payment ID, status or currency. So `d` also finds `completed`
  payments, and `usd` finds USD payments. We accept this: the page shows what the API returns, and does not
  filter again or add `pay_` to the term.

### F3 Clear filters

- **Clear Filters** shows only while a filter is active (a submitted search term or a currency).
- It empties the input, resets the currency, and goes back to page 1.

### F4 Payment not found

- A 404 shows "Payment not found." in place of the table. The filters stay.

### F5 Server error

- A 500 shows "Internal server error. Please try again later." in place of the table. The filters stay.

### F6 Currency filter

- A select with the accessible name "Filter by currency", a "Currencies" option for no filter, and the
  codes from `CURRENCIES` in `src/constants/index.ts`.
- Choosing a currency sends `currency` and resets to page 1. **Clear Filters** resets it too.

### F7 Combined search and currency

- The request carries both `search` and `currency`. Each row matches both.

### F8 Pagination

- **◀ Previous**, "Page N", and **Next ▶** below the table.
- **◀ Previous** is disabled on page 1. **Next ▶** is disabled on the last page (`page * pageSize >= total`).
- Each page shows different payments. Going back shows the earlier page again.

## Non-goals

- No payment detail view, sorting, export, or editing.
- No real backend and no authentication. MSW is the API.
- No change to the challenge contract: `src/App.test.tsx`, `src/constants/i18n.ts`,
  `src/constants/index.ts`, and `src/mocks/**`.

## Open questions for the owner

1. `CURRENCIES` has 8 codes (it adds `JPY` and `CZK`). The README lists 6. The plan uses the constant,
   because the README says the codes are in `src/constants/index.ts`.
