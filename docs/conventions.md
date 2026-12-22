# Conventions

## Code

- TypeScript `strict`. No `any`. No non-null `!` except in tests and in the starter's `src/main.tsx`.
- Model the domain first, in `src/types/payment.ts`. The mock data imports `Payment` from there.
- Derive types from constants: `type Currency = (typeof CURRENCIES)[number]` needs `as const`, which the
  fixed `src/constants/index.ts` does not have. Keep `string` for the param, and validate against the list.
- Use a discriminated union, not several booleans (`kind: "ok" | "notFound" | "error"`).
- Parse at the boundary: the API client validates the response. Inside the app, trust the types.
- Pure logic goes in `src/features/payments/lib/` and gets unit tests. Components stay thin.
- Effects live in a named hook (`usePayments`), never inline in a component. First ask if the effect is
  needed at all.
- Files: `kebab-case.ts` for modules, `PascalCase.tsx` for components. One component for each file.
- Named exports. The only default export is `App` (the starter's tests import it as the default).
- Comments only when the reason is not clear from the code.

## Text

- Every user-facing string comes from `I18N` in `src/constants/i18n.ts`. The contract tests match the exact text.
- Never edit `src/constants/i18n.ts`. If a string is missing, ask the owner.

## Styling

- One system, per `docs/adr/0005-styling.md`.
- No raw colour in a new component when the starter or the theme already has the value.

## Accessibility

- Every input has an accessible name. Query tests by role and name.
- Errors use `role="alert"`. The result region sets `aria-busy` while it loads.
- Target size at least 24 × 24 px (WCAG 2.2 AA 2.5.8). Focus is always visible.

## Tests

See `.claude/skills/frontend-test-strategy/SKILL.md` and `docs/testing.md`.

| Layer       | Tool               | Location              | Name         |
| ----------- | ------------------ | --------------------- | ------------ |
| Unit        | Vitest             | next to the module    | `*.test.ts`  |
| Integration | Vitest + RTL + MSW | next to the component | `*.test.tsx` |
| E2E + a11y  | Playwright + axe   | `tests/e2e/`          | `*.spec.ts`  |

- Never mock our own modules. Mock the HTTP boundary with MSW.
- No `.only` and no `.skip` in committed tests.

## Commits

- Conventional commits: `type(scope): subject`, for example `feat(payments): add currency filter`.
- `main` has one commit for each task: code, tests and docs together. Put the task number at the end of the
  subject, for example `feat(payments): show the payment list (005)`.
- Work on a task branch. Small commits are fine there, and the failing tests still come first. Squash them into
  one commit when the task is done.
- Each commit on `main` passes `npm run check`, from task 012 on. Before that, only step tests of later tasks fail.
- Each commit says why, not only what.
