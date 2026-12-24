# 0003 Data fetching

Status: Accepted
Date: 2026-12-22

## Context

The page gets its payments from an API over the network. That is slow at times, and it can fail. The page
must handle this well:

- **Answers can arrive in the wrong order.** A user searches, then quickly picks a currency. If the first
  answer arrives last, the page shows the wrong payments.
- **The user must know what is happening.** The page must know if it is loading, has an answer, or failed.
- **Going back must be quick.** A page that the user saw a moment ago should not load from nothing.

We can write this code, or use a library that does it. The starter already includes one, React Query, but
does not require it.

## Decision drivers

- A slow old answer never replaces a newer screen.
- One place talks to the API. Components never see HTTP.
- No dependency that one GET request does not need.

## Options

1. **React Query + `fetch`.** `fetch` does not throw on 4xx or 5xx, so the client checks the status.
2. **React Query + `axios`.** Adds shared rules for all requests (interceptors), and throws on 4xx and 5xx.
3. **SWR + `fetch`.** A smaller library that does the same job as React Query.
4. **Our own hook with `fetch`.** No library. We write the loading state, the cache and the check for late
   answers.

## Decision

Option 1.

- `fetchPayments` sends the request, and `usePayments` gives the page one state to show.
- React Query gives `fetchPayments` an `AbortSignal`, and `fetch` uses it. When the filters change, the browser
  stops the old request.
- The old rows stay visible, but faded, while new rows load (`keepPreviousData`). After a filter change they
  do not match the filter for a moment, and the fade shows that they are old. We first removed them after a
  filter change, but that needed our own comparison of each filter, which a new filter could break.

**Why React Query with `fetch`.** The starter already includes and connects React Query. `fetch` is part of
each browser, so it adds nothing to download.

**Why not the others:**

- **`axios`** helps when many requests share the same rules, such as sign-in. We have one request.
- **SWR** would work as well, but we would replace a library that is already in place.
- **Our own hook** is possible, but late answers and caching are easy to get wrong. We would write and test
  what React Query already does.

## Consequences

Positive:

- One `QueryCache` `onError` callback can report each failed request.
- The app does not download answers that nobody will see. The API can still finish the work for a stopped request.

Negative:

- React Query is larger than one endpoint strictly needs.
- Node's `fetch` rejects jsdom's `AbortSignal`, so the tests need their own environment:
  `src/test-utils/jsdom-with-node-abort.ts` is jsdom with the abort classes of Node.
