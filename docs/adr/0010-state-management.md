# 0010 State management

Status: Accepted
Date: 2026-12-22

## Context

State is what the app must remember while a person uses it. This page has three kinds:

| What                          | Example                      | Who else needs it?              |
| ----------------------------- | ---------------------------- | ------------------------------- |
| Payments from the API         | the five rows on screen      | nobody: it is a copy of the API |
| Filters and the page number   | `pay_134`, USD, page 2       | a colleague who opens the link  |
| Text that is not yet submitted | a half-typed ID              | only the search box             |

Many apps put all of this in one shared store. A store helps when distant parts of an app change the same
data. But it can also keep a second copy of data that lives somewhere else, and two copies can disagree.

So we must decide if the app needs a shared store.

## Decision drivers

- Each value lives in one place only.
- The code is as small as the page needs.
- A person can see quickly where a value comes from.

## Options

1. **Keep each kind where it belongs, with no shared store.** Payments in React Query (ADR 0003), filters in
   the page address (ADR 0004), and unsent text in local state (`useState`).
2. **Redux Toolkit.** One store for everything, with clear rules for changes and a tool to replay them. More
   code for each change.
3. **Zustand.** One store with much less code than Redux. Fewer rules.
4. **React Context.** Built into React. It passes a value to distant components, but does not manage it: we
   still write the state, and each change renders every component that reads it.
5. **Local state for everything.** The simplest code. We would write the cache for payments, and the filters
   would not be in the address.

## Decision

Option 1.

**Why.** Two of the three kinds already have a home from earlier decisions. Only the unsent text is left, and
only one component uses it. Nothing is left to put in a store.

**Why not the others:**

- **Redux and Zustand** would keep a second copy of the payments or the filters. Redux is the better choice
  when many screens change the same data, for example a payment that a user edits in several steps.
- **React Context** solves the problem of passing values through many layers. We have two layers.
- **Local state for everything** gives up the shared links and the cache.

## Consequences

Positive:

- No extra dependency, and no two copies to keep the same.

Negative:

- State is in three places, so a new developer must learn which kind goes where.
- If more screens need to change the same data, we must make this decision again.
