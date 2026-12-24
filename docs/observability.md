# Observability

Status: accepted. `docs/adr/0002-observability.md` picks our own logger with Sentry behind it. This page
says what to observe and why.

## The question it answers

When a merchant says "the payments page is broken", an engineer must answer three questions without a
screen share:

1. Did the page fail to render, or did the API fail?
2. Which request failed, with which status, and how long did it take?
3. Is it one user or everyone, and since which release?

A frontend with no telemetry answers none of them.

## What to emit

Each event is one structured object, not a free-text string.

| Event                    | When                                     | Fields                                                        |
| ------------------------ | ---------------------------------------- | ------------------------------------------------------------- |
| `payments.request`       | the client sends `GET /api/payments`     | `requestId`, `hasSearch`, `currency`, `page`, `pageSize`      |
| `payments.response`      | the request ends, with or without a response, unless the app cancels it | `requestId`, `durationMs`, `resultKind`, `status`, and `rowCount` (`success`) or `errorName` (`error`) |
| `ui.filter_changed`      | the user submits a search, picks a currency, clears, or pages | `action`, `page`                         |
| `ui.render_error`        | the error boundary catches an error      | `errorName`, `message`, `componentStack`                      |
| `web_vitals`             | LCP, INP, CLS are final                  | `name`, `value`, `rating`                                     |

Each event in Sentry also carries `release`: `local` in the Docker image, because Vercel does not pass the git SHA to a Docker build (ADR 0001).

A request ends as `success`, `notFound` (a 404) or `error`. An `error` is any other 4xx or 5xx, a
body that is not JSON, or no response (`status: null`).

A request that the app cancels, because the filters changed, has a `payments.request` and no `payments.response`.
It is not a failure (ADR 0003). But the Sentry SDK gives its span the status `internal_error`, so a widget that counts
failed spans also counts it.

In Sentry, a `payments.response` with `resultKind: "error"` is an error.
Each error has a `status` tag, to filter by. With `resultKind: "notFound"`, it goes to Sentry Logs as info: we can
search and count it, and it is not in the error rate (ADR 0011).
Every other event is a breadcrumb, the short history that Sentry shows with an error.

## What never to emit

- Customer names, addresses, or descriptions. They are personal data.
- The raw search term. Log `hasSearch: true`, or the term only when it matches `^pay_[a-z0-9_]+$`.
- Full response bodies.

`sentry-sink.ts` applies these rules, and its tests read what the SDK sends:

- Version 11 of the SDK collects user data, cookies, headers, bodies and query values by default. All are off, except
  the browser name (`User-Agent`) and the query parameters other than `search`.
- The value of `search` is replaced in each error, breadcrumb and span.
- Console breadcrumbs are off, because MSW writes full responses to the console.

The `frontend-security` skill checks these rules in review.

## Design

```mermaid
flowchart LR
	Client[payments-client.ts] -->|logEvent| Logger[observability/logger.ts]
	Boundary[ErrorBoundary.tsx] -->|logEvent| Logger
	Logger --> Sink{{sink}}
	Sink --> Console[console in dev]
	Sink --> Vendor[Sentry, if VITE_SENTRY_DSN is set]
	Vendor -.->|measures itself| Vitals[Web Vitals]
```

- `logger.ts` has one function for the app: `logEvent({ name, fields })`. `LogEvents` lists each event and its fields.
- React gives render errors to Sentry through the `createRoot` options that `startSentry` returns.
- The sink is injected at start-up in `src/main.tsx`. Tests use a memory sink and assert the events.
- `createRequestLogger()` in `utils/request-logger.ts` gives each request its `requestId` and start time. Call it inside
  the request function, once for each request. The id joins the two events of a request.
- The id is not sent to the API, because the mock does not read it. When a real backend can log it, send it as the
  `X-Request-Id` header.
- `ErrorBoundary` wraps `PaymentsPage`. It shows `I18N.SOMETHING_WENT_WRONG` and reports the error.

## Success metrics

| Question                      | Metric                             | First target           |
| ----------------------------- | ---------------------------------- | ---------------------- |
| Do searches work?             | `success` ÷ (`success` + `error`)  | 99.5 %                 |
| Is it fast enough?            | p95 of `durationMs`                | under 1,000 ms         |
| Does the page stay up?        | sessions with no crash             | 99.9 %                 |
| Does it feel quick?           | LCP, INP, CLS at p75               | "good" range           |
| Do users find what they need? | `notFound` ÷ all requests          | none; watch for a jump |

A 404 is most often a mistyped ID. A jump in it can mean a fault, such as a wrong API address.

## Dashboard

[Payment list health](https://marc-zaharescu.sentry.io/dashboard/7004648/?project=4512646266290256) in Sentry shows the
requests, errors, "Payment not found" logs and Web Vitals of this page.

- Do not use `failure_rate()` in a widget. It counts a 404 as a failure.
- The request widgets count only the live address. The other widgets also count previews.
- Sessions with no crash are not on it. See the Releases page in Sentry.

## Alerts

No alert with these thresholds is set up yet.

| Signal                                 | Threshold, first guess             |
| -------------------------------------- | ---------------------------------- |
| Share of `payments.response` with 5xx  | above 2 % over 5 minutes           |
| p95 `durationMs`                       | above 1,000 ms over 15 minutes     |
| `ui.render_error` count                | any new error signature after a release |
| Web Vitals p75                         | LCP above 2.5 s, INP above 200 ms, CLS above 0.1 |

The thresholds are first guesses. Set them again from a baseline.

## How a test proves it

- Unit test of the client with a memory sink: a 500 emits `payments.response` with `status: 500` and
  `resultKind: "error"`.
- Unit test: no event field contains the customer name of the response.
- RTL test: a component that throws inside the boundary shows `I18N.SOMETHING_WENT_WRONG` and emits
  `ui.render_error`.
