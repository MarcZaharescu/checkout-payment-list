# 0011 API errors

Status: Accepted
Date: 2026-12-22, changed 2026-12-24

## Context

A request can end in three ways: we get payments, nothing matches, or something fails. The page shows a
different message for each. The code must also know which ones are faults, because faults go in the error
log and can be worth a second try.

One case is not clear. The API answers "404, not found" each time a search has no match. In most systems a
404 means that something is wrong. Here it is an ordinary answer. So we must decide if our code treats it
as an error or as a result.

The user sees "Payment not found." in both cases.

## Decision drivers

- The code that reads the result is short, with few cases.
- One rule for each failed request.
- The error rate has real faults only, and we can still count the searches with no match.

## Options

1. **Throw on every status that is not a success.** One rule, and common in other projects. But each mistyped
   ID is an error in the log, and a rule for second tries must skip 404.
2. **Return a 404 as a result, and throw on the rest.** The log stays clean. But there is one more kind of
   result, and a real fault that answers 404, such as a wrong API address, looks like "no match".
3. **Never throw. Return every case as a result.** All cases are in the types. But React Query then sees a
   server failure as a good answer: it keeps it, and does not report it.

## Decision

Option 1. `fetchPayments` returns the payments, or throws a `PaymentsError` with the status: any 4xx or 5xx,
a network error (`null`), or a body that is not JSON. `ErrorMessage` picks the message from the status.

**The app code treats a 404 as an error. Only the log treats it differently**, because a search with no match is not
a fault. `handleFailure` logs a 404 as `notFound` and every other failure as `error`. In Sentry, a `notFound` goes to
Logs and an `error` to Issues.

This replaces option 2, which we used in task 008.

**Why.** The page has two outcomes, success and error, and one table from status to message. A 404 is
special only in the log.

**Why not the others:**

- **A 404 as a result** adds a type and a branch for a case that only changes the message.
- **Never throw** hides real failures from React Query.

## Consequences

Positive:

- A new message for a status is one line in one table.
- A mistyped ID does not raise the error rate.

Negative:

- A wrong API address, which answers 404, is not in the errors. Watch the share of `notFound` for a jump
  (`docs/observability.md`).
- If second tries come on later, they must skip 404.
