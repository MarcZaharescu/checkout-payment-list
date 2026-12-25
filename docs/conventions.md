# Conventions

## Code

- TypeScript `strict`. No `any`. No non-null `!` except in tests and in the starter's `src/main.tsx`.
- Model the domain first, in `src/types/payment.ts`. The mock data imports `Payment` from there.
- Derive types from constants: `type Currency = (typeof CURRENCIES)[number]`. A new currency goes only in
  `CURRENCIES`. Text from the URL or the select becomes a `CurrencyFilter` through `parseCurrency`.
- Use a discriminated union, not several booleans (`kind: "loading" | "success" | "error"`).
- Trust the API contract: the API client types the response and does not check its shape at runtime.
  `formatDate` and `formatAmount` show `—` for a missing or wrong value, so that one bad payment does not break the page.
- Pure logic goes in `src/features/payments/utils/` and gets unit tests. Components stay thin.
- Effects live in a named hook (`usePayments`), never inline in a component. First ask if the effect is
  needed at all.
- A hook has one job. Return a raw setter only if a change needs nothing else, such as a URL update.
- Keep functions flat: handle the failure and stop, then continue. Put helpers at module level, unless they need the
  state of one call. A name says everything that the function does. A type lives in the file of the thing it describes.
- Hooks go in `src/features/payments/hooks/`. `usePayments` stays in `api/`, next to its client.
- A hook file has only hooks. Its plain functions go in their own file, such as `filters-url.ts` for `use-filters.ts`.
- Files: `kebab-case.ts` for modules. For components and pages, see the `component-implementation` skill.
- Imports in `src/` and `e2e/`: an alias for a file in another folder, `./` for the same folder or below. ESLint rejects `../`.
  Each folder in `src/` has an alias with its name, such as `@features/` and `@constants/`. `src/types/` is
  `@app-types/`, because TypeScript reserves `@types/`. The aliases are in `vite.config.ts` and
  `tsconfig.app.json`. `e2e/tsconfig.json` has the ones that `e2e/` uses.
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
| E2E + a11y  | Playwright + axe   | `e2e/`                | `*.spec.ts`  |

- Never mock our own modules. Mock the HTTP boundary with MSW.
- No `.only` and no `.skip` in committed tests.
- Never assert class names. ESLint rejects all three.

## Commits

- Conventional commits: `type(scope): subject`, for example `feat(payments): add currency filter`.
- `main` has one commit for each task: code, tests and docs together. Put the task number at the end of the
  subject, for example `feat(payments): show the payment list (005)`.
- Work on a task branch. Small commits are fine there, and the failing tests still come first. Squash them into
  one commit when the task is done.
- Each commit on `main` passes `npm run check`.
- Each commit says why, not only what.
