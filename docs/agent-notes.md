# Agent notes

Standing facts for every task session. Correct or delete a line that is wrong. At most 12,000 characters.

- The contract is fixed: `src/App.test.tsx`, `src/constants/i18n.ts`, `src/constants/index.ts`,
  `src/mocks/**`, `public/mockServiceWorker.js`. The PreToolUse hook blocks edits to them.
- The mock returns 404 for a search with no match, not an empty list. See "Mock API facts" in
  `docs/architecture.md`.
- Always send `pageSize=5`. The mock defaults to 10.
- `src/App.tsx` creates a `QueryClient` with `retry: false`. The step tests need no retries.
- The step tests render `<App />` again in each test, but the `QueryClient` in `src/App.tsx` is created
  once at module load. Its cache lives across tests in one file. Keep that in mind when a step test sees
  stale data.
- `npm test` runs `npm install` first. Use `npx vitest run` or `npm run check` in loops.
- Never give `fetch` an `AbortSignal`: in jsdom every request then fails, and so do all step tests.
- `npm run check` fails until task 012, because Vitest also runs the step tests of tasks that are not built.
- Vitest writes `junit.xml` in the root (ignored by git).
- Node imports `.ts` files directly (type stripping), so scripts can import `src/constants/i18n.ts`.
- Prettier formats each edited file (ADR 0006). `.prettierignore` lists the supplied files that it skips.
