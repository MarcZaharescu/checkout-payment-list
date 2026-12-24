# Payment list

A page where a merchant finds a payment. It lists payments five at a time, searches by payment ID, filters by
currency, and says clearly when a payment does not exist or the server fails.

Built with React 19, TypeScript, Vite and Tailwind CSS. There is no backend: a mock API
([MSW](https://mswjs.io)) answers `GET /api/payments` in the browser. The original brief is in
[docs/challenge.md](docs/challenge.md).

**Live app:** <https://checkout-payment-list.vercel.app/>

![The payments page: search, table and pagination](docs/wireframes/payments_page.png)

## Run the app

You need Node 24 (see `.nvmrc`). No environment variables are needed.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. Try these searches:

| Search      | You see                                          |
| ----------- | ------------------------------------------------ |
| `pay_134_1` | one payment                                      |
| `pay_404`   | "Payment not found."                             |
| `pay_500`   | "Internal server error. Please try again later." |

**With Docker**, you do not need Node. This runs the built app in nginx on <http://localhost:8080>:

```bash
docker build -t payment-list .
docker run --rm -p 8080:8080 payment-list
```

The live app is private, so the link asks for a Vercel login. Without access, ask the owner of the repo for a
shareable link. [ADR 0001](docs/adr/0001-hosting.md) says why.

### Optional settings

Vite reads both when it starts or builds the app.

| Variable          | Effect                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------- |
| `VITE_USE_MOCKS`  | `true` puts the mock API in a build. `npm run dev` always has it.                               |
| `VITE_SENTRY_DSN` | Sends errors, logs and timings to Sentry. Without it, `npm run dev` logs events to the console. |

## Test and check

| Command                                          | What it does                                           |
| ------------------------------------------------ | ------------------------------------------------------ |
| `npm run check`                                  | Types, lint, format, and all unit and component tests  |
| `npx vitest run`                                 | Only the unit and component tests                      |
| `npm run test:step1` … `test:step8`              | The challenge tests, one step at a time, in watch mode |
| `docker compose up --build --exit-code-from e2e` | Browser tests in Docker, with nothing else to install  |
| `npm run test:e2e`                               | The same browser tests without Docker                  |

Before the first `npm run test:e2e`, install its packages and browser:

```bash
npm ci --prefix e2e
(cd e2e && npx playwright install chromium)
```

GitHub Actions runs `npm run check`, the build and the Docker browser tests on each push.

## Where things are

| Path                     | What is in it                                                                      |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `src/features/payments/` | The feature: page, components, hooks, API client and pure functions                |
| `src/common/components/` | Shared UI parts, such as buttons and table cells. They know nothing about payments |
| `src/observability/`     | The logger, the Sentry connection and the error boundary                           |
| `src/constants/`         | The texts that the user sees, the currencies and the API URL                       |
| `src/mocks/`             | The mock API and its data                                                          |
| `src/App.test.tsx`       | The challenge tests, one block for each step                                       |
| `e2e/`                   | Browser tests with Playwright, at phone and desktop size                           |
| `docs/`                  | Requirements, design, decisions and tasks                                          |

## Documentation

New here? Read the product requirements, then the architecture, then the decisions.

**The product**

| Document                             | What it answers                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| [Challenge brief](docs/challenge.md) | What were we asked to build? The 8 steps and the API description                    |
| [Product requirements](docs/prd.md)  | What does the page do, for whom, and what did we choose where the brief was silent? |
| [Design](docs/design.md)             | How must it look? Layout, formats, badge colours and messages                       |
| [UX scenarios](docs/ux-scenarios.md) | What does the user see after each action, and which test proves it?                 |

**How it is built**

| Document                               | What it answers                                                            |
| -------------------------------------- | -------------------------------------------------------------------------- |
| [Architecture](docs/architecture.md)   | What are the layers, where does code go, and how does the mock API behave? |
| [Flow](docs/flow.md)                   | How does a click become a request, and then a screen?                      |
| [Tech stack](docs/tech-stack.md)       | Which tools do we use, and why?                                            |
| [Decisions (ADRs)](docs/adr/README.md) | Which options did we compare, and why did we choose this one?              |
| [Conventions](docs/conventions.md)     | How do we write code, tests and commits?                                   |
| [Testing](docs/testing.md)             | Why do the tests have this shape, and what do the challenge tests miss?    |

**How it runs**

| Document                                           | What it answers                                                      |
| -------------------------------------------------- | -------------------------------------------------------------------- |
| [Observability](docs/observability.md)             | What do we record, what do we never record, and what are the targets? |
| [Before production](docs/production-strategy.md)   | What is missing, how do we roll it out, and how do we bring it to merchants? |

**How we work with AI agents**

| Document                           | What it answers                                               |
| ---------------------------------- | ------------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)             | Which commands and rules must an agent follow?                |
| [Pipeline](docs/pipeline.md)       | How does a task go from idea to finished change?              |
| [Tasks](docs/tasks/)               | What was the scope and the Definition of Done of each change? |
| [Agent notes](docs/agent-notes.md) | Which facts and traps must an agent know first?               |

## Monitoring

The [Payment list health dashboard](https://marc-zaharescu.sentry.io/dashboard/7004648/?project=4512646266290256)
in Sentry (login needed) shows:

- **Requests:** how many, by HTTP status, and how long they take (p50 and p95)
- **Errors:** by title and by release
- **Payment not found:** how often. This is not an error, so it has its own chart
- **Web Vitals:** LCP, INP and CLS at p75

The demo uses the mock API, so its request times are not those of a real server. The targets are in
[Observability](docs/observability.md#success-metrics).
