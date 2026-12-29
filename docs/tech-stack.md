# Tech stack

The starter fixes most of the stack. Each other choice has an ADR in `docs/adr/`. All are
`Accepted`. Only the owner accepts an ADR. Ask before you add or upgrade a dependency.

## Fixed by the starter

| Area          | What                                                        | Notes                                               |
| ------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| UI            | React ^19.0.0, react-dom                                    |                                                     |
| Language      | TypeScript ~5.7.2, `strict`, `noUnusedLocals`               | `npm run typecheck` (`tsc -b`)                      |
| Bundler       | Vite ^6.3.4, `@vitejs/plugin-react`                         | dev server on port 3000                             |
| Tests         | Vitest ^3.1.3, jsdom, Testing Library 16, jest-dom          | `jest` ^29 is installed but no script uses it       |
| Mock API      | MSW ^2.8.2, worker in `public/mockServiceWorker.js`         | browser in dev and in the demo, node in tests                       |
| Dates         | date-fns ^4.1.0                                             | the tests format dates with `format()`              |
| Lint          | ESLint ^9.21 with typescript-eslint, react-hooks, jsx-a11y  | `npm run lint`                                      |
| Node          | `.nvmrc` says 24                                            |                                                     |
| Data and styling | `@tanstack/react-query` ^5, Tailwind CSS ^3.4        | we use both: choices 3 and 5 below                  |

We keep Vite (ADR 0015). Next.js adds server rendering, routing and API routes, and one client-side page needs none of
them.

## Choices

### 1. Hosting and packaging: decided

ADRs: `0001-hosting.md`, `0009-packaging.md` and `0012-demo-data.md` in `docs/adr/`.
The app is static files in `dist/`. MSW runs in the browser, so a static host can serve the demo with the mock, if the build starts MSW in production.

| Option               | For                                                       | Against                                          |
| -------------------- | --------------------------------------------------------- | ------------------------------------------------ |
| Vercel               | Preview URL for each push, zero config for Vite           | Vendor lock for headers config (`vercel.json`)   |
| Netlify              | Same as Vercel; `_headers` file for security headers       | —                                                |
| Docker + nginx       | Shows packaging: multi-stage build, one image, any cloud, headers from `vercel.json` | More to explain and keep; needs a host, such as Vercel, for preview URLs |
| GitHub Pages         | Free, in the same repo                                    | No custom headers, so no CSP; SPA needs a 404 trick |

Decision: Docker + nginx as the package, and a private Vercel deployment that runs it for the live demo, with
MSW behind a build flag. For real production, see `docs/production-strategy.md`.

### 2. Observability: decided

ADR: `docs/adr/0002-observability.md`. Details in `docs/observability.md`.

| Option                           | For                                                         | Against                                         |
| -------------------------------- | ----------------------------------------------------------- | ----------------------------------------------- |
| Sentry (`@sentry/react`)         | Errors, traces and Web Vitals in one SDK; error boundary included | A vendor account and a DSN; bundle cost     |
| `web-vitals` + own logger        | Small, no account; a `logger.ts` with a pluggable sink      | No dashboard; you build what Sentry gives       |
| Grafana Cloud (Faro)             | Open source SDK; strong dashboards for the whole system      | More to learn; this app has only the page       |
| OpenTelemetry web                | Vendor-neutral traces; the trace header reaches the API      | Heavy for one page; needs a collector           |

Decision: our own `logger.ts`, with the Sentry free plan as the sink of the hosted demo.

### 3. Data fetching and state management: decided

ADRs: `0003-data-fetching.md`, `0010-state-management.md` and `0011-api-errors.md` in `docs/adr/`.

| Option                                 | For                                                             | Against                                   |
| -------------------------------------- | --------------------------------------------------------------- | ----------------------------------------- |
| React Query + `fetch`                  | Installed; `App.tsx` already sets it up with `retry: false`; cache, abort, `placeholderData` for pages | One more concept to explain |
| React Query + `axios`                  | Interceptors for logging                                        | Adds `axios` again, and bundle size, for one GET |
| `fetch` + `useReducer` in a custom hook | No library; full control; shows the state machine directly     | You write abort, race and cache handling  |

Decision: React Query with `fetch`. Every failure is a thrown error, a 404 too.

### 4. Filter state in the URL: decided

ADR: `docs/adr/0004-filter-state-in-url.md`.

| Option                          | For                                                       | Against                                        |
| ------------------------------- | --------------------------------------------------------- | ---------------------------------------------- |
| Component state only            | Simple; the tests render `<App />` with no router         | A reload loses the filters; no shareable link  |
| `URLSearchParams` + `history`   | Shareable link, back button works, no router              | You parse and validate the params; more tests  |

Decision: the URL, with `URLSearchParams` and `history`, from the first filter task.

### 5. Styling: decided

ADR: `docs/adr/0005-styling.md`.

| Option              | For                                                                     | Against                                          |
| ------------------- | ----------------------------------------------------------------------- | ------------------------------------------------ |
| styled-components   | The starter's `components.tsx` had every part that the screenshots show | Runtime CSS cost; two systems if Tailwind stays |
| Tailwind CSS        | The starter's README names it; `App.tsx` uses it | Rewrite the starter components                   |
| CSS Modules         | Ordinary CSS; built into Vite; no clashes                               | Move the Tailwind layout; define our own colours and sizes |

Decision: Tailwind only. Task 005 removed styled-components.

### 6. Lint and format: decided

ADR: `docs/adr/0006-lint-and-format.md`.

| Option                | For                                                      | Against                                     |
| --------------------- | -------------------------------------------------------- | ------------------------------------------- |
| ESLint (as is) + Prettier | ESLint is set up; Prettier is one dev dependency     | Starter has 7 ESLint errors to fix first     |
| oxlint + Prettier     | Fast                                                     | Replaces the starter's config; less to gain here |
| ESLint, no formatter  | No new dependency                                        | Formatting drifts; the hook skips Prettier  |

Decision: keep ESLint, add Prettier.

### 7. End-to-end tests: decided

ADR: `docs/adr/0007-e2e-tests.md`.

| Option                         | For                                                        | Against                                    |
| ------------------------------ | ---------------------------------------------------------- | ------------------------------------------ |
| Playwright + `@axe-core/playwright` | Real browser, 375 and 1280 px, axe, with its own test runner | Two dev dependencies and a browser download |
| Cypress                        | Very good interactive runner                               | WebKit is experimental; parallel CI runs need its cloud service |
| No e2e                         | The step tests and RTL tests cover behaviour               | No real-browser or a11y check              |

Decision: Playwright + axe. `npm run test:e2e` runs it here, and CI runs it in Docker.

### 8. Internationalisation: decided

ADR: `docs/adr/0008-internationalisation.md`.

Decision: keep the supplied `I18N` constants. Use `react-i18next` when a second language is needed.

### 9. CI/CD: decided

ADR: `docs/adr/0013-ci-cd.md`.

| Option         | For                                                  | Against                                         |
| -------------- | ---------------------------------------------------- | ----------------------------------------------- |
| GitHub Actions | Where the code is; Vercel reads its result directly  | The pipeline file works only on GitHub          |
| CircleCI       | Good tools for large pipelines                       | A second service with access to the code        |
| Jenkins        | Free software; full control on our own machines      | We run, update and secure the machine           |

Decision: GitHub Actions.

### 10. Form management: decided

ADR: `docs/adr/0016-form-management.md`.

Decision: controlled inputs with local React state. Compare React Hook Form and Formik again when the forms grow.
