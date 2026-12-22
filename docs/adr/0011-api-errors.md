# 0011 API errors

Status: Accepted
Date: 2026-12-22

## Context

A request can end in three ways: we get payments, nothing matches, or something fails. The page shows a
different message for each. The code must also know which ones are faults, because faults go in the error
log and can be worth a second try.

One case is not clear. The API answers "404, not found" each time a search has no match. In most systems a
404 means that something is wrong. Here it is an ordinary answer. So we must decide if our code treats it
as an error or as a result.

The user sees "Payment not found." in both cases.

## Decision drivers

- The error log has real faults only.
- The types name each case, so the page cannot forget one.
- One place reads the HTTP status.

## Options

1. **Throw on every status that is not a success.** One rule, and common in other projects. But each mistyped
   ID is an error in the log, and a rule for second tries must skip 404.
2. **Return a 404 as a result, and throw on the rest.** The log stays clean. But a real fault that answers
   404, such as a wrong API address, looks like "no match".
3. **Never throw. Return every case as a result.** All cases are in the types. But React Query then sees a
   server failure as a good answer: it keeps it, and does not report it.

## Decision

Option 2. `fetchPayments` returns `ok` or `notFound`. It throws a `PaymentsError` for each other failure:
other 4xx, 5xx, a network error, or a body that is not valid.

**Why.** When a search has no match, the API worked and the user got an answer. Other failures give the user
no answer.

**Why not the others:**

- **Throw on everything** makes each mistyped ID look like a fault, and real faults are hard to see. It is
  the better choice when a 404 is never expected.
- **Never throw** hides real failures from React Query.

## Consequences

Positive:

- A 404 counts as a success in our metrics (ADR 0002).
- If second tries come on later, 404 never gets one.

Negative:

- A wrong API address can show "Payment not found." to every user. The client logs the status of each
  answer, so a rise in 404s is visible.
