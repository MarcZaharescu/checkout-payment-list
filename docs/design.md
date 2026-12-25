# Design

The screenshots in `docs/wireframes/*.png` are the design. They come with the challenge. This page lists what they
show, so that a task can cite a rule and not a picture.

## Screens

| Screenshot                                  | State                              | Step |
| ------------------------------------------- | ---------------------------------- | ---- |
| `payments_page.png`                         | first load, table only             | 1    |
| `search_by_payment_id.png`                  | search input and **Search**, no filter | 2 |
| `search_by_payment_id_with_search.png`      | one row for `pay_134_1`            | 2    |
| `clear_filters.png`                         | search active, **Clear Filters** visible | 3 |
| `payment_not_found.png`                     | message box "Payment not found."   | 4    |
| `internal_server_error.png`                 | message box "Internal server error. Please try again later." | 5 |
| `filter_by_currency.png`                    | EUR chosen, 5 EUR rows             | 6    |
| `filter_by_payment_id_and_currency.png`     | `pay_205` and EUR, 2 rows          | 7    |
| `paginate_payments_page_1.png`              | page 1, **◀ Previous** disabled    | 8    |
| `paginate_payments_page_2.png`              | page 2, both buttons enabled       | 8    |

The screenshots come from different stages of the build. Some show no currency select. The final page
shows all controls.

## Layout, top to bottom

1. White header bar: "Checkout.com" (`I18N.APP_TITLE`), bold. Already in `src/App.tsx`.
2. Heading h2: "All payments" (`I18N.PAGE_TITLE`).
3. Filter row: search input (wide), currency select, **Search** (blue), **Clear Filters** (grey, only
   while a filter is active). On a phone the row stacks.
4. One of: the table card, the empty box, or the message box.
5. Inside the table card, below the rows: the pagination row.

## Table

- Columns: Payment ID, Date, Amount, Customer, Currency, Status.
- Header row: light grey background, bold text. Rows: no stripes. Hover tint.
- The table scrolls sideways inside its card on a narrow screen.

## Formats

| Value    | Format                                  | Example                 |
| -------- | --------------------------------------- | ----------------------- |
| Amount   | two decimals, no symbol, no code        | `250.00`, `85.25`       |
| Date     | `dd/MM/yyyy, HH:mm:ss`, 24-hour, local time | `15/04/2024, 11:00:00` (data `10:00:00Z`, shown in BST) |
| Status   | lowercase text in a badge               | `completed`             |
| Currency | three-letter code                       | `USD`                   |
| Missing customer or currency | `I18N.EMPTY_CUSTOMER`, `I18N.EMPTY_CURRENCY` | `—` |
| Missing or wrong date or amount | `I18N.EMPTY_CUSTOMER`, because there is no text of its own | `—` |

Every currency has two decimals, also JPY: see "Amounts" in `docs/prd.md`.
Amounts have no thousands separator: `1234.50` (DC1 in `docs/prd.md`). No screenshot has an amount of 1,000 or
more.

## Status badge

| Status      | Background   | Text        |
| ----------- | ------------ | ----------- |
| `completed` | light green  | dark green  |
| `pending`   | light amber  | brown       |
| `failed`    | light red    | red         |
| `refunded`, and any unknown status | light grey | dark grey |

No screenshot shows `refunded`. It is grey because a refund is not a failure (DC2 in `docs/prd.md`).
The badge always shows its text, so colour is not the only signal.

## Messages

- Not found and server error share one box: full width, pale pink background, red text, rounded,
  directly under the filter row. The table, its header and the pagination are hidden. The filter row
  keeps the user's input.
- The empty state (`I18N.NO_PAYMENTS_FOUND`) is a grey, centred `EmptyBox`. Past page 1 it also has
  the `default` button `I18N.GO_TO_FIRST_PAGE`.

## Pagination

- Left: **◀ Previous**. Centre: "Page N" as plain text. Right: **Next ▶**.
- Small white buttons with a grey border. A disabled button is faded and has the `disabled` attribute.
- The buttons' text is `I18N.PREVIOUS_BUTTON` and `I18N.NEXT_BUTTON`. The arrows are part of those strings.

## Colours

The values come from the starter's ready-made parts (for example **Search** `rgb(61, 108, 209)`, error box
`#fee2e2` and `#b91c1c`). Those parts are gone, and Tailwind classes follow their values (ADR 0005).
The browser tests check the contrast with axe. The grey **Clear Filters** button (white text on `#6b7280`) is close
to the 4.5:1 limit.

| Part             | Values                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------- |
| Page             | max width 72rem, padding 2.5rem 1rem                                                         |
| Input, select    | border `#d1d5db`, radius 0.375rem, focus ring 3px `rgba(59, 130, 246, 0.4)`                  |
| **Search**       | `rgb(61, 108, 209)`, hover `rgb(33, 65, 154)`, white text                                    |
| **Clear Filters** | `#6b7280`, hover `#4b5563`, white text                                                      |
| Default button   | starter `#7f8ca8` has a contrast of 3.4:1 with white text, so we use slate-500 `#64748b`, hover slate-600 |
| Table            | header `#f3f4f6`, border `#e5e7eb`, row hover `#f1f5f9`, cells 1rem padding, 0.875rem text   |
| Badge            | completed `#d1fae5` and `#15803d`; pending `#fef3c7` and `#92400e`; failed `#fee2e2` and `#b91c1c`; refunded and unknown: Tailwind gray-200 and gray-700 |
| Error box        | `#fee2e2` and `#b91c1c`, padding 1rem, radius 0.375rem                                       |
| Empty box        | `#f9fafb` and `#4b5563`, centred, padding 1rem                                               |
| Pagination       | row padding 0.75rem 1rem, top border `#e5e7eb`; button border `#d1d5db`, disabled opacity 0.5 |
| Spinner          | 1.5rem, 4px border `#3b82f6`, one turn each second                                           |
