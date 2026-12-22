# 0012 Data for the hosted demo

Status: Accepted
Date: 2026-12-22

## Context

The app has no real API. A mock API (MSW) runs inside the browser and answers each request. Today it starts
only in development. If we host the app as it is, each request fails and the user sees an error in place of
the payments.

So we must decide where the hosted demo (ADR 0001) and the image (ADR 0009) get their data.

## Decision drivers

- The demo behaves like the app in development, with the same data and the same errors.
- A normal production build has no mock data in use.
- Little extra to build, test and host.

## Options

1. **The same mock API, behind a build setting.** The mock runs in the browser of the visitor.
2. **A small real API**, for example a serverless function that returns the same data.
3. **A fixed JSON file.** Simple, but it cannot search, filter, change pages or return an error.

## Decision

Option 1. The mock starts when the build has `VITE_USE_MOCKS=true`. The setting is off by default.

**Why the mock API.** It already has the data and the error cases, and the tests use the same code.

**Why not the others:**

- **A small real API** is a second project to build, test and host. It is the right choice when the app gets
  real users.
- **A fixed file** cannot show the main features.

## Consequences

Positive:

- The demo needs no server and no database.

Negative:

- The demo build contains mock code. A real production build must not. See `docs/production-strategy.md`.
- The mock is a service worker, and browsers allow that only on HTTPS or `localhost`.
