# 0007 End-to-end tests

Status: Accepted
Date: 2026-12-22

## Context

Most of our tests run in a simulated browser. They are fast, but the simulation does not draw the page. So
they cannot answer these questions:

- Does the page fit on a phone?
- Is the text easy to read against its background?
- Can a person use the page with only a keyboard, and see where they are?
- Does the complete app work together, from the address bar to the table?

A page can pass each simulated test and still be broken for a real person. So we also want tests that open
the app in a real browser and use it as a person does. The starter has no tool for this.

## Decision drivers

- A real browser, at phone and desktop size.
- Accessibility checks on the real page.
- Fast, free, and runs from the command line and in CI.

## Options

1. **Playwright + `@axe-core/playwright`.** Drives Chromium, Firefox and WebKit (the engine of Safari).
   Parallel runs are built in and free.
2. **Cypress.** A very good interactive runner, and easy to learn. WebKit support is experimental, and
   its own parallel runs in CI need the Cypress Cloud service.
3. **WebdriverIO or Selenium.** The widest browser and device coverage. More set-up than one page needs.
4. **Vitest browser mode.** Real-browser component tests in the test runner we have. It does not replace a
   test of the complete, running app.
5. **No e2e.** jsdom only. It cannot prove layout, focus or contrast.

## Decision

Option 1, with the Playwright test runner. `npm run test:e2e` tests the built app in Chromium at 375 px and 1280 px, and
saves screenshots. Each test also fails on an axe violation or a console error. CI runs the same tests on each push, against the Docker image (ADR 0009).

`e2e/` is its own npm package, with its own lock file. The app does not install Playwright, and the browser tests in
Docker do not install React.

**Why Playwright.** Two things make the difference:

- **Safari.** It can run the same test in Chrome, Firefox and WebKit, the engine of Safari. In Cypress,
  WebKit is still experimental.
- **Speed at no cost.** It runs tests at the same time on one machine, with nothing to add. The Cypress way
  to do this needs its cloud service.

**Why not the others:**

- **Cypress** is the closest choice, and it would work here. Its interactive runner is very good, and a team
  that already uses it has no strong reason to change.
- **WebdriverIO and Selenium** support more browsers and devices than we need, and take more work to set up.
- **Vitest browser mode** tests one component at a time. We want to test the complete app.
- **No browser tests** leaves the questions above without an answer.

## Consequences

- Positive: evidence from a real browser for each step.
- Positive: the back button and shared links (ADR 0004) can be tested as a user uses them.
- Negative: two dev dependencies and a browser download of some hundred MB.
- Negative: two installs. After `npm ci`, run `npm ci --prefix e2e` for the browser tests. TypeScript is in both packages.
- Negative: only Chromium runs now. Firefox and WebKit are a small change, for the production checklist.
- Browser tests are slower than unit tests, so logic stays in unit tests (`docs/testing.md`).
