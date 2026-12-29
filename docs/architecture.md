# Architecture

Status: built. This page describes the app as it is. The ADRs in `docs/adr/` hold the decisions.

## Shape of the app

The app is one page: a Vite + React 19 single-page app. It has no application server and no database: nginx
only sends the built files (see [How it is served](#how-it-is-served)). In development,
in tests and in the hosted demo, Mock Service Worker (MSW) answers `GET /api/payments`. The browser uses `src/mocks/browser.ts`,
and Vitest uses `src/mocks/node.ts`. Both load the same handlers from `src/mocks/handlers.ts`.

```mermaid
flowchart LR
	UI[PaymentsPage and its components] --> Hook[usePayments hook]
	Hook --> Client[payments API client]
	Client -->|GET /api/payments| MSW[(MSW handlers)]
	Client -.->|events| Obs[observability module]
	Obs -.->|if a DSN is set| Sentry[(Sentry)]
	UI -.->|render errors| Obs
```

## How it is served

The app is a Docker image: nginx and the built files (ADR 0009). Vercel runs the image for the live demo (ADR 0001).

```mermaid
flowchart LR
	subgraph Vercel
		Nginx[nginx in a Docker container]
	end
	subgraph Browser
		App[React app] -->|GET /api/payments| MSW[(MSW service worker)]
	end
	Nginx -->|HTML, CSS, JS| App
```

- nginx sends the files, the security headers and the cache rules. The headers are written in `vercel.json`, and
  the image build makes the nginx rules from them.
- In the demo, nginx gets no payment requests: MSW answers them in the browser (ADR 0012).
- In development, the Vite server sends the files, not nginx.

## Layers

Each layer imports only from the layers below it.

| Layer          | Folder                                   | Owns                                                                 |
| -------------- | ---------------------------------------- | -------------------------------------------------------------------- |
| Page           | `src/features/payments/pages/PaymentsPage.tsx` | Composes the feature. `src/App.tsx` imports it. No fetch logic.      |
| Components     | `src/features/payments/components/`      | Results, table, filters, pagination, status badge. Props in, events out. |
| Common components | `src/common/components/`              | Button, input, select, table parts, layout, message box, spinner. They know nothing about payments. |
| State and data | `src/features/payments/api/use-payments.ts`, `src/features/payments/hooks/` | The filter state and the fetch state.          |
| API client     | `src/features/payments/api/payments-client.ts` | Builds the request, throws a `PaymentsError` for a failed request, types the body. |
| Pure logic     | `src/features/payments/utils/`           | `formatAmount`, `formatDate`, `toQueryParams`, page math.            |
| Domain types   | `src/types/payment.ts`                   | `Payment`, `PaymentSearchResponse`. The mock data imports from here. |
| Observability  | `src/observability/`                     | Logger, Sentry connection, error boundary. See `docs/observability.md`.     |
| Contract       | `src/constants/i18n.ts`, `src/mocks/`, `src/App.test.tsx` | Fixed by the challenge. Never edit.                          |

## Module layout

```
src/
	App.tsx                          QueryClientProvider + layout
	common/components/               one folder each
		Button/                          default, primary, secondary, outline
		Input/  Select/  MessageBox/  Spinner/
		Container/  Title/  FilterRow/  PaginationRow/
		Table/  TableHead/  TableHeader/  TableBody/  TableRow/  TableCell/
	features/payments/
		api/payments-client.ts           fetchPayments(filters, signal) → PaymentSearchResponse, throws PaymentsError
		api/use-payments.ts              usePayments(filters) → { state, isShowingOldRows, refetch }
		utils/format.ts                  formatAmount, formatDate
		utils/filters.ts                 Filters, PaymentQuery (filters + page), FIRST_PAGE, parseCurrency, hasActiveFilters
		utils/query.ts                   toQueryParams(filters)
		utils/complex-query.ts           parseComplexQuery: reads `id:pay_12 AND currency:AUD`
		utils/filters-url.ts             reads, checks and writes the filters in the URL (ADR 0004)
		utils/pagination.ts              hasPrevious, hasNext
		hooks/use-filters.ts             useFilters() → submitted filters; follows back and forward
		hooks/use-search-draft.ts        useSearchDraft(submitted) → the text in the search input
		pages/PaymentsPage.tsx  composition only
		components/PaymentResults/index.tsx  one of: spinner, table and pagination, EmptyBox, ErrorMessage
		components/PaymentsTable/index.tsx
		components/PaymentRow/index.tsx
		components/PaymentFilters/index.tsx
		components/CurrencySelect/index.tsx
		components/Pagination/index.tsx
		components/StatusBadge/index.tsx
		components/EmptyBox/index.tsx       no rows; past page 1, a button to the first page
		components/ErrorMessage/index.tsx   picks the message for an HTTP status
	observability/
		logger.ts                        logEvent, setLogSink, and the list of events
		sentry-sink.ts                   startSentry(): sends the events to Sentry, without personal data
		utils/request-logger.ts         createRequestLogger() → logRequest, logSuccess, logNotFound, logError
		ErrorBoundary.tsx
	test-utils/                      shared test helpers: environment, mock server, log capture, query wrapper, payments page
	types/payment.ts
```

## From input to screen

How a user action becomes a request, and how the response becomes a screen. The reasons for this behaviour are in
[Design choices](prd.md#design-choices) in the PRD.

```mermaid
flowchart TD
	Load([Page load]) --> Filters
	Type[User types in the search input] --> Draft[draft search term<br/>no request]
	Draft -->|Search button or Enter| Submit[submitted search = draft]
	Pick[User picks a currency] --> Cur[currency = choice]
	Clear[User clicks Clear Filters] --> Reset[search = empty, currency = empty]
	Next[User clicks Next or Previous] --> Page[page = page ± 1]

	Submit --> Page1[page = 1]
	Cur --> Page1
	Reset --> Page1
	Page1 --> Filters
	Page --> Filters

	Filters[filters: search, currency, page] --> Params[toQueryParams<br/>search, currency, page, pageSize=5<br/>empty values left out]
	Params --> Req[GET /api/payments?...]
	Req --> API{{MSW handler}}

	API -->|200, rows| Ok[table + pagination]
	API -->|200, no rows| Empty[empty box<br/>NO_PAYMENTS_FOUND]
	API -->|404| NF[message box<br/>PAYMENT_NOT_FOUND]
	API -->|500| SE[message box<br/>INTERNAL_SERVER_ERROR]
	API -->|401, other, network error| Other[message box<br/>SOMETHING_WENT_WRONG]
	Req -.->|while waiting| Loading[aria-busy<br/>old rows stay, faded]
```

## API contract (client side)

The mock is the API. The client treats it like a real service.

**Request:** `GET /api/payments?search=<term>&currency=<code>&page=<n>&pageSize=5`

- `toQueryParams` leaves out empty values, so the URL has no `search=` with no value.
- `toQueryParams` turns the search `id:pay_12 AND currency:AUD` into `search=pay_12&currency=AUD`. It sends an invalid
  query as it was typed, and the API returns 404.
- The client always sends `pageSize`. The mock defaults to 10 when it is missing, and the challenge brief says 5.

**Response 200:** `{ payments: Payment[], total: number, page: number, pageSize: number }`

**Result type.** The client returns the payments or throws a `PaymentsError` with the HTTP status (ADR 0011).
When the filters change, React Query cancels the old request, and the client throws an `AbortError` that no screen shows.
A 404 is an error too: the API uses it for a search with no match. Only the log keeps it apart, as `notFound`.

```ts
class PaymentsError extends Error {
	status: number | null;                        // any 4xx or 5xx; null when no response arrived
}

type FetchState =                               // the state that usePayments returns
	| { kind: "loading" }
	| { kind: "success"; payments: Payment[]; total: number; page: number; pageSize: number }
	| { kind: "error"; status: number | null };
```

**Fetch state** in the hook adds `loading`, and turns a thrown `PaymentsError` into `error`. The view maps each state to one screen:

| Fetch state                     | Screen                                     | Text                                |
| ------------------------------- | ------------------------------------------ | ----------------------------------- |
| `loading` (first load)          | table area with `aria-busy`, spinner       | none                                |
| `success` with rows             | table and pagination                       | data                                |
| `success` with no rows          | empty box                                  | `I18N.NO_PAYMENTS_FOUND`            |
| `error` with status 404         | message box in place of the table          | `I18N.PAYMENT_NOT_FOUND`            |
| `error` with status 500         | message box in place of the table          | `I18N.INTERNAL_SERVER_ERROR`        |
| `error`, other status           | message box in place of the table          | `I18N.SOMETHING_WENT_WRONG`         |

On a page or filter change, the old rows stay visible but faded until the new rows arrive, so the table does
not jump. `isShowingOldRows` is true during that time, and the region has `aria-busy`.

## Mock API facts

The challenge brief (`docs/challenge.md`) and the handler disagree in places. The handler is what the tests run against.

| Fact                                                                          | Source                          |
| ----------------------------------------------------------------------------- | ------------------------------- |
| A search or filter with no match returns **404**, not 200 with an empty list. | `handlers.ts`                   |
| 200 with an empty list happens only for a page past the end.                  | `handlers.ts` (slice)           |
| `search` matches `id`, `status` and `currency`. It does not match `customerName` (the brief says it does). | `handlers.ts` |
| `search` is lower-cased before the match.                                     | `handlers.ts`                   |
| `search=pay_404` → 404. `search=pay_500` → 500. `search=401` → 401.           | `handlers.ts`                   |
| `pageSize` defaults to **10** when missing (the brief says 5).               | `handlers.ts`                   |
| 77 payments in all, so 16 pages at size 5. The last page has 2 rows.          | `mockPaymentsData.ts`           |
| No record has `clientId`, although the example in the brief has it.                 | `mockPaymentsData.ts`           |
| Statuses: `completed`, `pending`, `failed`, `refunded`.                       | `mockPaymentsData.ts`           |
| Currencies in the data include `JPY` and `CZK`.                               | `mockPaymentsData.ts`           |
| MSW starts in development, and in a build made with `VITE_USE_MOCKS=true` (ADR 0012). Any other build has no API. | `src/main.tsx`               |

## Why the filtering runs in the API

The server filters and pages. The client sends the filters and renders one page. The client never loads
all payments to filter them. That is how a real payments API with millions of rows works, and the tests
assert that both params reach the API (step 7).

## Decisions

None is open. See `docs/tech-stack.md` for the options and `docs/adr/` for each record.
