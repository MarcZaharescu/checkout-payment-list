# 0002 Observability

Status: Accepted
Date: 2026-12-22

## Context

When a user says "the payments page is broken", we cannot see what they saw. The failure happened in their
browser, not on our side. Without records, we can only ask for a screenshot and guess.

We want to answer three questions:

- **What failed?** The page itself, or the request for the payments?
- **How many users have the problem?** One person, or everyone?
- **Is the app healthy now?** Do most searches work, and are they fast?

So the app must record what happens and send it to a place where we can look at it. Two facts shape the
choice:

- **The data is sensitive.** Payments have customer names and addresses. These must never leave the browser
  in a log.
- **An error count is not enough.** Five failures in ten searches is an outage. Five in ten thousand is not.
  So we must record the successes too.

`docs/observability.md` lists each event and its fields.

## Decision drivers

- Answer "is it working?" with a success rate, not only a list of errors.
- See each failure and its cause in a dashboard, at no cost for a small app.
- No customer data leaves the browser.
- The app, the tests and the container work with no account.

## Options

1. **Own logger + Sentry free plan.** Errors with the line of code, traces, metrics and Web Vitals in one
   SDK. More bundle size, and a second company gets the data.
2. **Own logger + Grafana Cloud free plan (Faro).** Open source SDK, and stronger dashboards across page,
   servers and databases. More to learn, and this app has only the page.
3. **Own logger + `web-vitals`, no service.** Small and private. No dashboard, no error grouping.
4. **PostHog or Vercel Analytics.** Made for product use and visits, not to find faults.
5. **OpenTelemetry web SDK.** Vendor-neutral. Needs a collector. Heavy for one page.

## Decision

Option 1.

- All code calls `src/observability/logger.ts`. Only one sink file knows Sentry, so option 2 is a change in
  one file.
- Sentry starts only when the build has `VITE_SENTRY_DSN`. Without it, the logger writes to the console in
  development, and nothing in other builds.
- Session replay is off. The search term is removed from each URL before it is sent, because the filters
  are in the URL (ADR 0004).
- `web-vitals` is not added. The Sentry SDK measures them.
- Task 003 adds the logger and the Sentry sink, task 005 the payments events, and task 009 the error boundary.

**Why Sentry.** It is built around errors: each problem is one entry, with its cause, how often it happens,
and who it affects. We can use it on the first day, with no dashboard to build.

**Why not the others:**

- **Grafana** also collects browser errors. Its strength is dashboards that show the page, the servers and
  the databases together. We have only the page, so we would learn a larger tool and not use that strength.
  It is the better choice if the company already uses it.
- **No service** means that we record events and nobody can look at them later.
- **PostHog and Vercel Analytics** are built around visits and clicks. Finding faults is not their main job.
- **OpenTelemetry** needs a separate place to collect and show the data.

## Consequences

Positive:

- One place to see a failure, its cause and its release.
- A mistyped ID goes to Sentry Logs, not to the errors (ADR 0011), so it does not raise the error rate.

Negative:

- A second company gets technical data from the browser. A real payments company must approve that first.
- More code in the page. Measure the bundle before and after.
- Ad blockers stop some events, so the numbers are a little low.
- If the page is fully down, it sends nothing. Production needs an uptime check from outside.
- The CSP must allow the Sentry address.
