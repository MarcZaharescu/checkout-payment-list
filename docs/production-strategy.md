# Before production

What is missing before real merchants can use this app, by topic. The demo is private and runs on a mock API, so it
does not need these items. Each open box is work to do. [Already in place](#already-in-place) lists what exists.

## Build

### API and data

- [ ] A real payments API replaces the mock. The build has no mock code: no `VITE_USE_MOCKS`, and no
      `mockServiceWorker.js` in `dist/`
- [ ] The API contract is agreed and written down, for example with OpenAPI
- [ ] A search with no match returns 200 and an empty list. The mock returns 404, which can also hide a wrong API address
- [ ] The client checks the shape of each response. Today it trusts it
- [ ] Requests have a timeout, and safe failures get a second try
- [ ] The page handles 401 (sign in again), 403 (no access) and 429 (too many requests)

### Sign-in and access

- [ ] Users sign in, with the company's single sign-on
- [ ] The API checks which payments each user may see. The browser is not a security boundary
- [ ] A session ends after a time with no activity, and sign-out works
- [ ] An audit log records who looked at which payments

### Design system

- [ ] Colour tokens with names by purpose, such as `action-primary` and `status-failed`. Today the classes use
      Tailwind colours directly, and the **Search** button has fixed hex values
- [ ] Tokens for spacing, type, radius and shadow
- [ ] The parts in `src/common/components/` use, or move to, the company design system
- [ ] A component catalogue, such as Storybook, shows each part in each state
- [ ] Visual tests find a change that nobody wanted
- [ ] The brand font is loaded. Today the CSS names Inter, but nothing loads it
- [ ] The favicon works. `index.html` asks for `/favicon.svg`, and only `favicon.png` exists
- [ ] A decision on dark mode

### Accessibility

- [ ] A person tests the page with a screen reader, and with only a keyboard
- [ ] The page works at 400 % zoom and with high contrast settings
- [ ] An accessibility statement, if the law asks for one

### Languages and formats

- [ ] The languages are agreed, and the texts have translations (ADR 0008)
- [ ] Amounts follow the currency. Today each has two decimals, but JPY has none
- [ ] The page says which time zone the dates use

### Performance

- [ ] CI checks a size limit for the JavaScript bundle
- [ ] Web Vitals and request times are measured with real users and the real API

## Protect

### Security

- [ ] A penetration test is done, and its findings are fixed
- [ ] A threat model exists for the page and its API
- [ ] HTTPS only, with an HSTS header
- [ ] The Content Security Policy reports violations, and somebody reads the reports
- [ ] CI scans the dependencies, the code and the Docker image, and looks for secrets in commits
- [ ] Dependency updates arrive automatically, and have an owner
- [ ] There is a way to report a vulnerability

### Privacy and compliance

- [ ] Legal and security approve each vendor that gets data, such as Sentry and the host, and its region
- [ ] A review confirms which rules apply, such as GDPR and PCI DSS
- [ ] Logs and errors have a retention time
- [ ] Search terms in the URL are acceptable in browser history and server logs (ADR 0004)

### Testing

- [ ] The browser tests also run in Firefox and WebKit. Today they run in Chromium
- [ ] Contract tests prove that the client and the real API agree
- [ ] A load test of the API with a realistic number of payments

## Run

### Monitors and alerts

- [ ] An uptime monitor opens the page from outside. A page that is down sends no events
- [ ] An alert for the share of 5xx answers, and of requests with no answer
- [ ] An alert for slow requests (p95)
- [ ] An alert for a new error after a release
- [ ] An alert for a jump in "Payment not found"
- [ ] An alert for Web Vitals that leave the "good" range
- [ ] Each alert has an owner, a channel and a short guide: what to check, and what to do
- [ ] The targets are agreed. The first guesses are in [observability.md](observability.md#success-metrics)

### Observability

- [ ] Sentry knows the environment, so previews do not mix with production
- [ ] Source maps go to Sentry, so that a stack trace shows our code. They are not public
- [ ] The request id goes to the API as `X-Request-Id`, to join browser and server logs
- [ ] The trace sample rate fits the traffic and the budget. Today it is 100 %

### Operation

- [ ] A team owns the app, with support hours and an on-call plan
- [ ] A plan for an incident: who decides, who tells the merchants, and how
- [ ] The host plan allows commercial use, and gives the availability that we need
- [ ] A custom domain

## Rollout

### Before the first release

- [ ] A failed check blocks a merge to `main`, and each change has a review
- [ ] A staging environment with the real API
- [ ] The build that was tested is the build that goes live
- [ ] Rollback is written down, and somebody has tried it
- [ ] A feature flag can turn the page off, or limit it to some merchants
- [ ] The numbers that stop the rollout are agreed, such as the error share and p95

### In stages

Go to the next stage only when the numbers are good and no serious problem is open.

- [ ] Stage 1: our own team, with real data
- [ ] Stage 2: a few merchants who agreed to test it
- [ ] Stage 3: a small share of all merchants
- [ ] Stage 4: everyone

### After each stage

- [ ] A smoke test passes on the live page
- [ ] Somebody checks the [dashboard](observability.md#dashboard) for new errors and slow requests
- [ ] Feedback from merchants and support is read, and the important items have an owner
- [ ] When everyone has it: remove the flag, and turn off what the page replaces

## Go to market

### Who and why

- [ ] The first group of merchants is chosen, with the problem that the page solves for them
- [ ] Merchants confirmed the problem, in interviews or in a pilot
- [ ] We know what they use today, and why this is better
- [ ] One sentence says what the page does for them

### Offer

- [ ] The scope of the first version is agreed. Today there is no payment detail, sorting or export
- [ ] A decision on price: part of the current product, or paid
- [ ] Legal approves the terms and the use of the brand name

### Launch

- [ ] Help pages and a short guide for the first use
- [ ] Support and account managers have training, and answers to common questions
- [ ] The announcement is ready: email, a note in the product, release notes
- [ ] A launch date and one person who decides go or no-go

### Success

- [ ] Targets for use, such as merchants who come back each week, and searches that find a payment
- [ ] A target for fewer "where is my payment?" questions to support
- [ ] Product analytics measure these, with consent where the law asks for it
- [ ] A way to send feedback from the page
- [ ] A review after 30 and 90 days: continue, change or stop

## Already in place

- CI runs types, lint, format, unit tests, the build and the browser tests on each push
- axe checks WCAG 2.2 AA in the browser tests, at 375 px and 1280 px
- Security headers: a Content Security Policy, `nosniff`, a referrer policy, and no framing by other sites
- Files with a hash in the name are cached for one year, and the browser always checks for a new `index.html`
- The container does not run as root, and its base images have fixed versions
- Errors, "not found" logs, traces and Web Vitals go to Sentry with no customer data, and there is a
  [dashboard](observability.md#dashboard)
- An error boundary shows a message when the page fails to render
