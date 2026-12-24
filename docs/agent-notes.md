# Agent notes

Standing facts for every task session. Correct or delete a line that is wrong. At most 12,000 characters.

- The contract is fixed: `src/App.test.tsx`, `src/constants/i18n.ts`,
  `src/mocks/**`, `public/mockServiceWorker.js`. The PreToolUse hook blocks edits to them.
  It also blocks a shell command that names one of them and has a `>` anywhere, such as `2>&1`. Read them with the Read tool.
- The mock returns 404 for a search with no match, not an empty list. See "Mock API facts" in
  `docs/architecture.md`.
- Always send `pageSize=5`. The mock defaults to 10.
- `src/App.tsx` creates a `QueryClient` with `retry: false`. The step tests need no retries.
- The step tests render `<App />` again in each test, but the `QueryClient` in `src/App.tsx` is created
  once at module load. Its cache lives across tests in one file. Keep that in mind when a step test sees
  stale data.
- `npm test` runs `npm install` first. Use `npx vitest run` or `npm run check` in loops.
- The tests run in `src/test-utils/jsdom-with-node-abort.ts`. With plain `jsdom`, `fetch` rejects the `AbortSignal`,
  every request fails, and so do all step tests.
- CI (`.github/workflows/ci.yml`) runs `npm run check`, the build and the browser tests. See the result with `gh run list` and `gh run view <id> --log-failed`.
- Vitest writes `junit.xml` in the root (ignored by git).
- Node imports `.ts` files directly (type stripping), so scripts can import `src/constants/i18n.ts`.
- Prettier formats each edited file (ADR 0006). `.prettierignore` lists the supplied files that it skips.
- `e2e/` is its own package. `npm ci --prefix e2e` installs it, and `npm run test:e2e` also type-checks it. `npm run check` does not.
- The browser tests in `e2e/` test the production build on port 4300. Import `test` from `e2e/fixtures.ts`: it adds the
  axe and console checks.
- `.verify/` is a hidden folder, so the artifact upload in CI needs `include-hidden-files: true`.
- The axe check runs only at the end of each browser test. End a test in the state that you want it to check.
