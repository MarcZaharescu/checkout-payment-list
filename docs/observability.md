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
| `payments.response`      | the response arrives                     | `requestId`, `status`, `durationMs`, `resultKind`, `rowCount` |
| `payments.request_failed`| network error, timeout, or invalid body  | `requestId`, `errorName`, `durationMs`                        |
| `ui.filter_changed`      | the user submits a search, picks a currency, clears, or pages | `action`, `page`                         |
| `ui.render_error`        | the error boundary catches an error      | `errorName`, `message`, `componentStack`                      |
| `web_vitals`             | LCP, INP, CLS are final                  | `name`, `value`, `rating`                                     |

Every event also carries `release` (the git SHA from the build) and `sessionId` (random, per tab).

## What never to emit

- Customer names, addresses, or descriptions. They are personal data.
- The raw search term. Log `hasSearch: true`, or the term only when it matches `^pay_[a-z0-9_]+$`.
- Full response bodies.

The `frontend-security` skill checks these rules in review.

## Design

```mermaid
flowchart LR
	Client[payments-client.ts] -->|log.event| Logger[observability/logger.ts]
	Boundary[ErrorBoundary.tsx] -->|log.error| Logger
	Logger --> Sink{{sink}}
	Sink --> Console[console in dev]
	Sink --> Vendor[Sentry, if VITE_SENTRY_DSN is set]
	Vendor -.->|measures itself| Vitals[Web Vitals]
```

- `logger.ts` has one interface: `event(name, fields)`, `error(error, fields)`, `metric(name, value)`.
- The sink is injected at start-up in `src/main.tsx`. Tests use a memory sink and assert the events.
- The API client creates the `requestId` and sends it as the `X-Request-Id` header. A real backend can
  log the same id, so one id joins both sides of a request.
- `ErrorBoundary` wraps `PaymentsPage`. It shows `I18N.SOMETHING_WENT_WRONG` and reports the error.
- React Query reports through a `QueryCache` `onError` callback, so failed queries
  reach the logger in one place.

## Success metrics

| Question                      | Metric                             | First target           |
| ----------------------------- | ---------------------------------- | ---------------------- |
| Do searches work?             | (`ok` + `notFound`) ÷ all requests | 99.5 %                 |
| Is it fast enough?            | p95 of `durationMs`                | under 1,000 ms         |
| Does the page stay up?        | sessions with no crash             | 99.9 %                 |
| Does it feel quick?           | LCP, INP, CLS at p75               | "good" range           |
| Do users find what they need? | `notFound` ÷ all requests          | none; watch for a jump |

A `notFound` is a success for the system. A jump in it can still mean a fault, such as a wrong API address.

## Alerts and dashboards (when it is hosted)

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
