---
name: component-implementation
description: How a UI component is designed and built in this Vite + React 19 SPA - reuse, styling per the accepted ADR, file layout, state as a discriminated union, data through a typed client, accessibility. Use before you design (S5) or write (S7) any React component, hook, or style change.
---

# component-implementation

Read `docs/design.md` (screens, states, colours) and `docs/architecture.md` (layers, module layout) first.

## 0. Decisions that must be made first

- Styling: `docs/adr/0005-styling.md`. Data fetching: `docs/adr/0003-data-fetching.md`.
  State: `docs/adr/0010-state-management.md`. Errors: `docs/adr/0011-api-errors.md`.
  Filter state in the URL: `docs/adr/0004-filter-state-in-url.md`.
- If one that your change needs still has `Status: Proposed`, do not choose for the owner. Stop, keep the
  task status, and write the question in the task notes.

## 1. Reuse before you build

1. Look in `src/features/payments/components/` and `src/components/` first.
2. `src/components/components.tsx` is the starter's styled-components set (Table, SearchInput, Select,
   StatusBadge, ErrorBox, PaginationRow, …). ADR 0005 picks Tailwind: task 005 replaces
   them and deletes the file. Do not import from it.
3. No UI library unless the owner approves it (AGENTS.md rule 5).

List, in your plan: the components you reuse, the new components, and each new prop and type.

## 2. Styling

- Use Tailwind only (ADR 0005).
- Never hard-code a colour, radius or spacing that the system already has as a token or theme value.
- Status is never colour alone: the badge shows the status text (`completed`, `pending`, `failed`, …).
- Check 375 px and 1280 px. The table scrolls sideways inside its card on a phone; the page does not.

## 3. File layout

```
src/features/payments/components/PaymentsTable.tsx       named export `PaymentsTable`, one component
src/features/payments/components/PaymentsTable.test.tsx  RTL + MSW (see frontend-test-strategy). Required.
```

- `src/components/PaymentsPage.tsx` stays: `src/App.tsx` imports it. It composes the feature; it holds no
  fetch logic.
- Props interface is exported as `PaymentsTableProps`. Domain types come from `src/types/payment.ts`
  (the mock data imports `Payment` from there), never re-declared.

## 4. State and data

- Model fetch state as a discriminated union (`loading | success | empty | notFound | error`), not booleans.
  Map HTTP status to that union in one place: the API client.
- Components never call `fetch` or `axios`. Data comes through `src/features/payments/api/`.
- Filters (`search`, `currency`, `page`) are one object of one type. Changing a filter sets `page` to 1.
- The search input is a draft. The query uses the submitted value (Search button or Enter), so typing does
  not send a request on each key.
- Pure logic (format amount and date, build query params, page math) goes in `src/features/payments/lib/`
  with unit tests.
- Numbers (page size 5) go in `src/features/payments/config.ts`. Do not add them to the fixed
  `src/constants/index.ts`.

## 5. Text

- Every user-facing string comes from `I18N` in `src/constants/i18n.ts`. No literal text in JSX.
- `I18N.PREVIOUS_BUTTON` and `I18N.NEXT_BUTTON` already hold the ◀ ▶ characters. Do not add icons.
- A missing customer or currency shows `I18N.EMPTY_CUSTOMER` / `I18N.EMPTY_CURRENCY`.

## 6. Accessibility (WCAG 2.2 AA)

- Every control has a label: the search input has `aria-label={I18N.SEARCH_LABEL}` (or a visible label),
  `type="search"`, and the placeholder; the select has `aria-label={I18N.CURRENCY_FILTER_LABEL}`.
- Wrap the filters in a `<form role="search">` so Enter submits.
- Use native elements: `<table>` with `<th scope="col">`, `<button>`, `<select>`. No `div` buttons.
- Errors: `role="alert"`. The result region: `aria-busy` while it loads. The page label ("Page 2"):
  `aria-live="polite"`.
- Disabled pagination buttons use the `disabled` attribute. Targets ≥ 24×24 px. Visible focus.

## Done checklist

- [ ] Reused components listed; no second styling system
- [ ] Types from `src/types/payment.ts`; numbers from `config.ts`; strings from `I18N`
- [ ] Loading, empty, not found and error states handled
- [ ] Tests per frontend-test-strategy; `npm run check` passes
