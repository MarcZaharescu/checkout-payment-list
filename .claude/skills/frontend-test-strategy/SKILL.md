---
name: frontend-test-strategy
description: Which test layer covers which Definition of Done item in this Vite + React SPA (Vitest unit, RTL + MSW integration, the contract step tests in src/App.test.tsx, Playwright e2e + axe), how to query, MSW conventions, when a test may be skipped, and the test lock. Use before writing tests for a feature or UI bug (S6), or when deciding whether a change needs a test.
---

# frontend-test-strategy

Read `docs/testing.md` first. It holds the reasons; this skill holds the rules.

## 0. The contract tests are fixed

`src/App.test.tsx` holds the step tests (`describe("App - Step N: …")`). `npm run test:stepN` runs one step.
They are the challenge contract: never edit them, and never edit `src/constants/i18n.ts`,
`src/constants/index.ts` or `src/mocks/**` (the PreToolUse hook blocks it). Your own tests go next to the
code. They add the cases that the step tests leave out (for example, Next disabled on the last page).

## 1. Map each Done item to one layer

| Done item is about…                                     | Layer       | Tool               | File                                   |
| ------------------------------------------------------- | ----------- | ------------------ | -------------------------------------- |
| pure logic (format amount/date, build query, page math) | Unit        | Vitest             | `src/features/payments/lib/*.test.ts`  |
| the API client (status → result, params sent)           | Unit        | Vitest + MSW node  | `src/features/payments/api/*.test.ts`  |
| what a user sees/does in one component tree, all states | Integration | Vitest + RTL + MSW | `src/features/payments/**/X.test.tsx` |
| the whole page against the challenge contract           | Contract    | `src/App.test.tsx` | fixed: run `npm run test:stepN`        |
| a whole journey in a real browser; layout; a11y         | E2E         | Playwright + axe   | `e2e/*.spec.ts` (ADR 0007)       |

Every new file with logic gets its own test file. Every Done item gets at least one test. Loading, empty and
error states are Done items. The test name states the props or input and the expected result
(`"shows Payment not found for a 404"`). ESLint rejects an item id (`D3`) at the start.

The `verify` skill says how to run and write the browser tests.

## 2. Write them first, see them fail

1. Write the tests. Stub the module (`throw new Error("Not implemented")`) so imports resolve.
2. Run them: `npx vitest run <path>`. Quote the failure. It must fail for the expected reason (not a typo
   or a bad import).
3. Commit the tests on their own: `test(<scope>): failing tests for <feature>`.
4. `npm run tests:lock`. From now on the hook blocks edits to test files. Only the user unlocks.

## 3. Query rules

- `getByRole(role, { name })` first, then `getByLabelText`, then `getByText`. `getByTestId` only for
  elements with no role.
- The contract tests find the search input by placeholder `I18N.SEARCH_PLACEHOLDER` or by role `searchbox`
  with name `I18N.SEARCH_LABEL`, and the select by role `combobox` with name `I18N.CURRENCY_FILTER_LABEL`.
  Keep both names.
- Wait with `findBy*` / `waitFor`, never `setTimeout` or fixed sleeps.
- The contract tests use `fireEvent`. In your own tests use `@testing-library/user-event` if ADR 0007 or a task
  adds it; until then `fireEvent` is the installed tool. Do not install it without approval.
- Assert what a user perceives (text, role, `aria-busy`, disabled, value), not implementation (state,
  class names, call counts of our own functions).
- Import strings from `I18N`. Never repeat a user-facing string in a test.

## 4. MSW conventions

- The mock API is `src/mocks/handlers.ts`, shared by the browser (`browser.ts`) and Vitest (`node.ts`). One
  behaviour, two transports. Do not change it.
- Know its behaviour (docs/architecture.md, "Mock API facts"): a filter with no match returns **404**, not
  an empty list; the default `pageSize` is 10 when the param is missing; `search` matches id, status and
  currency, not the customer name; `search=401` returns 401.
- Override per test with `server.use(...)`: one handler for a slow response (loading state), one for an
  error the mock cannot produce (for example a network error).
- The contract test file calls `server.listen()` with the default `onUnhandledRequest: "warn"`. In your own
  test files use `server.listen({ onUnhandledRequest: "error" })`.
- Never mock our own modules (`vi.mock("../api/...")`). Mock HTTP only.
- React Query: each test renders with a new `QueryClient` with `retry: false` (the contract tests need it, see
  `src/App.tsx`), so cache state does not leak between tests.

## 5. E2E conventions (when ADR 0007 is Accepted)

- Projects `desktop` (1280 px) and `mobile` (375 px) both run every spec.
- Each journey runs `AxeBuilder().withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"])` and
  asserts zero violations.
- The dev server (MSW) is the backend. Never call a real service.

## 6. When a test may be skipped

Only these, and you write the reason in the task notes:

1. A pure style change (CSS values only, no markup or logic) that verify screenshots at 375/1280 px cover.
2. A copy-only change in a string that no test asserts (rare here: the i18n file is fixed).
3. Config comments and docs.

Everything else needs a test. A bug fix always starts with a failing regression test.

## 7. Definition of Done for tests

- [ ] Each Done item → named test(s); states covered (loading, empty, error)
- [ ] Tests failed first for the right reason; committed before implementation; locked
- [ ] No `.only` / `.skip` / `.todo` (`node scripts/check-test-integrity.mjs`)
- [ ] `npm run test:stepN` passes for the task's step and every earlier step
- [ ] `npm run check` passes
