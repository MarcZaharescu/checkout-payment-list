# Flow

How a user action becomes a request, and how the response becomes a screen.

## From input to screen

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
	Req -.->|while waiting| Loading[aria-busy<br/>old rows stay on a page change]
```

## Rules the diagram encodes

- Typing alone never sends a request. The submitted value drives the query.
- Picking a currency sends a request at once. It uses the last submitted search, not the draft.
- Any filter change resets the page to 1. Only **Next ▶** and **◀ Previous** change the page.
- The filters stay on screen in every result state, so the user can fix the search.
- A newer request replaces an older one. React Query ignores the answer of the older one, so a
  slow old response cannot overwrite a newer screen. The network request itself is not cancelled (ADR 0003).

## Step 7 and the draft value

The step 7 test types `pay_134`, clicks **Search**, then picks USD. The request after the currency
change must carry `search=pay_134&currency=USD`. It does, because the click submitted the term before
the currency change.

## Telemetry on the same path

Each request emits `payments.request` and `payments.response` with one `requestId`. Each user action
emits `ui.filter_changed`. See `docs/observability.md`.
