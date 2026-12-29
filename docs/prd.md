# Product requirements: payment list

## Purpose

A merchant operations user opens one page and finds a payment. They see the latest payments, search by
payment ID, filter by currency, and page through the results. When a payment does not exist or the
server fails, the page says so in plain words and keeps the user's filters.

The starter is
[`cko-recruitment/payment-list-challenge-react`](https://github.com/cko-recruitment/payment-list-challenge-react).
Its README (now `docs/challenge.md`) and its contract tests are the requirements.

## Users and their questions

- An operations user asks: "Did payment `pay_134_1` go through?" They search by ID.
- A finance user asks: "Which payments in EUR are there?" They filter by currency.
- Both ask: "Is the list empty, or is the system down?" The page shows different messages for
  "not found" and "server error".

## Features

Each feature is one task. F1 to F8 are the challenge steps, and F9 is our addition. The task file holds the Definition of Done.
Where the challenge left the behaviour open, we made a choice. See [Design choices](#design-choices), DC1 to DC16.

| ID  | Feature                         | Task                                     | Contract test            | Status  |
| --- | ------------------------------- | ---------------------------------------- | ------------------------ | ------- |
| F1  | Payment list table              | `docs/tasks/005-payment-list.md`         | `npm run test:step1`     | Built   |
| F2  | Search by payment ID            | `docs/tasks/006-search-by-id.md`         | `npm run test:step2`     | Built   |
| F3  | Clear filters                   | `docs/tasks/007-clear-filters.md`        | `npm run test:step3`     | Built   |
| F4  | Payment not found (404)         | `docs/tasks/008-payment-not-found.md`    | `npm run test:step4`     | Built   |
| F5  | Server error (500)              | `docs/tasks/009-server-error.md`         | `npm run test:step5`     | Built   |
| F6  | Currency filter                 | `docs/tasks/010-currency-filter.md`      | `npm run test:step6`     | Built   |
| F7  | Combined search and currency    | `docs/tasks/011-combined-filters.md`     | `npm run test:step7`     | Built   |
| F8  | Pagination                      | `docs/tasks/012-pagination.md`           | `npm run test:step8`     | Built   |
| F9  | Complex search                  | `docs/tasks/014-complex-search.md`       | none                     | Built   |

Setup tasks come before and after the features. They add no feature.

| Task                                     | What it adds                                | Status  |
| ---------------------------------------- | ------------------------------------------- | ------- |
| `docs/tasks/001-hosting.md`              | Private Vercel previews with mock payments  | Built   |
| `docs/tasks/002-github-actions.md`       | Checks on each push                         | Built   |
| `docs/tasks/003-sentry.md`               | Faults of the page in Sentry                | Built   |
| `docs/tasks/004-e2e-playwright-setup.md` | Browser tests with the Playwright runner    | Built   |
| `docs/tasks/013-docker.md`               | The same app as a Docker image              | Built   |

### F1 Payment list table

- On load, the page requests `page=1` and `pageSize=5` and shows 5 rows.
- Columns, in order: Payment ID, Date, Amount, Customer, Currency, Status. Headers come from `I18N`.
- The amount shows two decimals and no symbol (`250.00`). See [Amounts](#amounts). The date shows `dd/MM/yyyy, HH:mm:ss` in local time.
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
- Any other failure, such as no network, shows "Something went wrong!" (DC8).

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
- A page past the end shows "No payments found." and a button to page 1 (DC10).

### F9 Complex search

- `id:pay_12 AND currency:AUD` in the search input shows the payments that match both parts.
- The only operator is ` AND `. Upper and lower case are the same, and the two parts can be in either order.
- `id` matches as in F2: any part of the payment ID, status or currency.
- An unknown ID or currency, a wrong query, or a different currency in the dropdown shows "Payment not found."
- The query is not in the URL, so a refresh shows the full list (ADR 0004).

## Amounts

### What the API sends

- `amount` is a JSON number in the main unit of the currency: `150.5` with `EUR` is 150.50 euros. It is not in cents.
- `currency` is a separate field. An amount has no meaning without it.
- The app keeps the amount as a TypeScript `number`.

### How the page shows it

| The API sends                | The page shows | Rule                                                 |
| ---------------------------- | -------------- | ---------------------------------------------------- |
| `250`, `USD`                 | `250.00`       | Always two decimals                                  |
| `1234.5`, `EUR`              | `1234.50`      | No thousands separator (DC1)                         |
| `-25.5`, `GBP`               | `-25.50`       | A minus sign for a negative amount                   |
| `200`, `JPY`                 | `200.00`       | The same two decimals (DC16)                         |
| no amount, or not a number   | `—`            | One wrong payment does not break the page            |

The code is in the Currency column, so the amount has no symbol. `formatAmount` in
`src/features/payments/utils/format.ts` applies these rules.

### What the app does not do

The app only shows amounts. It does not add, compare, convert or round them for a calculation. For this reason a
`number` is enough, although `0.1 + 0.2` is not exactly `0.3` in JavaScript.

A feature that calculates, such as a total or a refund, needs two changes first:

- The API sends whole numbers in the smallest unit of the currency: `25050` for 250.50 USD.
- The server does the calculation, and the page shows the result.

### Japanese yen

Yen has no decimals, so the usual format is `200`, not `200.00`. The page shows `200.00`, for these reasons:

- The screenshot of the challenge shows `200.00` for the yen payment `pay_134_4`, and step 1 asks for that format.
- The value is still correct. Each yen amount in the mock data is a whole number, so the decimals are always `.00`.
- One rule for all currencies is simpler. JPY is the only one of the 8 currencies in `CURRENCIES` with no decimals.

Before real payments, the number of decimals must follow the currency. `Intl.NumberFormat` knows it: 0 for JPY, 2 for
USD, 3 for KWD. This is in the checklist in `docs/production-strategy.md`.

Be careful if the API changes to the smallest unit. `25000` is 250.00 USD, but 25,000 JPY. Code that always divides by
100 shows a yen amount that is 100 times too small.

## Design choices

The challenge does not say how to handle these cases. An ADR, where there is one, has the other options.

| ID   | Feature    | Design choice                                                                 | Why                                                                                   | ADR  |
| ---- | ---------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---- |
| DC1  | F1         | An empty customer or currency shows "—". Amounts have no thousands separator. | An empty cell looks like a fault. No screenshot shows a separator.                    |      |
| DC2  | F1         | `refunded` and any unknown status get a grey badge. The badge always has text. | A refund is not a failure, and a new status from the API must not break the list.     |      |
| DC3  | F1         | On a narrow screen the table scrolls inside its card, also with the keyboard. | All six columns stay, and the page itself does not move sideways.                     |      |
| DC4  | F2, F6, F8 | The search, currency and page are in the URL. An invalid value becomes the default. | Refresh, back and shared links work. Anyone can edit a URL.                     | 0004 |
| DC5  | F2         | A search has at most 100 characters, in the input and in the URL.             | The two limits agree, so a refresh never loses a search.                              | 0004 |
| DC6  | F3         | **Clear Filters** moves the focus to the search input.                        | The button disappears, so a keyboard user would lose their place.                     |      |
| DC7  | F4         | The app treats a 404 as an error. Only the log keeps it apart, as `notFound`. | The page has two outcomes, and a mistyped ID does not raise the error rate.           | 0011 |
| DC8  | F5         | One general message for every other failure. No automatic retry: a second click on **Search** sends the request again. | The user decides when to try again, and keeps the filters. | 0011 |
| DC9  | F6         | The select lists all 8 codes in `CURRENCIES`. The brief lists 6.             | The brief names that file as the source, and the data has `JPY` and `CZK`.           |      |
| DC10 | F8         | A page past the end shows a message and a button to page 1. It does not redirect. | A redirect needs an effect and a second request for a rare case.                  | 0004 |
| DC11 | F6, F7     | A currency applies at once, with no **Search** click. It uses the last submitted search, not the text in the input. | A select has no half-typed value. Text that is not submitted never filters. | |
| DC12 | F2, F3, F6 | A change of search or currency goes back to page 1.                           | The old page number means nothing in a new list.                                      |      |
| DC13 | F6, F8     | The old rows stay, faded, until the new rows arrive.                          | The page does not jump, and the fade shows that the rows are old.                     | 0003 |
| DC14 | F2, F6     | A slow old answer never replaces a newer one.                                 | The rows always match the filters on screen in the end.                               | 0003 |
| DC15 | F4         | A search or filter with no match shows "Payment not found.". "No payments found." is only for a page past the end. | The API returns 404 for no match. A real API should return an empty list: see `docs/production-strategy.md`. | 0011 |
| DC16 | F1         | Each amount has two decimals, also in JPY.                                    | The screenshot shows `200.00` for a JPY payment. See [Amounts](#amounts).             |      |

## Non-goals

- No payment detail view, sorting, export, or editing.
- No real backend and no authentication. MSW is the API.
- No change to the challenge contract: `src/App.test.tsx`, `src/constants/i18n.ts`,
  and `src/mocks/**`. One exception, which the owner asked for: `GO_TO_FIRST_PAGE` in `i18n.ts` (DC10).
