---
name: frontend-security
description: React SPA security checklist for this repo - XSS sinks, URL and query-param handling, data from the API treated as untrusted, PII in logs and telemetry, VITE_ env leaks, hosting headers, dependencies. Use during independent review (S9) alongside thermo-nuclear-review, or when you touch rendering of API data, URL params, logging, telemetry, env vars or hosting config.
---

# frontend-security

Review the diff against each item. Report findings as `file:line — severity — issue — fix`.
Severity: high (exploitable or leaks data), medium (defence-in-depth gap), low (hygiene).

This is a payments list: the data has customer names and addresses. Treat it as personal data even though
the mock is fake.

## Rendering (XSS)

- [ ] No `dangerouslySetInnerHTML`. If unavoidable: sanitised with a vetted sanitiser, and the reason in a comment.
- [ ] No API or user value in `href`/`src` without a scheme allow-list (`https:`). Block `javascript:` and `data:`.
- [ ] No `eval`, `new Function`, or string `setTimeout`.
- [ ] API text is rendered as text (JSX escapes it). No HTML strings.

## Input and the API boundary

- [ ] Query params are built with `URLSearchParams`, never by string concatenation.
- [ ] Values read from the page URL (ADR 0004) are parsed: `page` is a positive
      integer, `currency` is one of `CURRENCIES`, `search` has a maximum length. Invalid → default.
- [ ] The API response is validated or narrowed at the client boundary before components use it.
- [ ] Error messages shown to the user are the `I18N` strings, never the raw server message or stack.

## Logging and telemetry (docs/observability.md)

- [ ] No PII (customer name, address, description) in `console.*`, error reports, breadcrumbs or analytics.
      Log payment ids, status codes, durations and the filter shape, not the values of the customer.
- [ ] The search term is logged only when it is a payment id pattern, or is redacted.
- [ ] Error reporting (ADR 0002) scrubs request bodies and query strings by default.

## Secrets and env

- [ ] Only non-secret values use the `VITE_` prefix: Vite puts every `VITE_*` value in the bundle.
      A telemetry DSN or public key is not a secret; an API token is.
- [ ] No `.env*` file is committed (`.gitignore` covers them).

## Hosting (docs/adr/0001)

- [ ] The host sends `Content-Security-Policy` (at least `default-src 'self'`; MSW needs `worker-src 'self'`),
      `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
      `frame-ancestors 'none'`.
- [ ] If the mock runs in a hosted demo, the deployment is private (ADR 0001), or the page says that the
      data is mock data.
- [ ] External links with `target="_blank"` use `rel="noopener noreferrer"`.

## Dependencies

- [ ] A new dependency was approved by the user (AGENTS.md rule 5).
- [ ] `npm audit --audit-level=high --omit=dev` is clean, or each finding has a note.
