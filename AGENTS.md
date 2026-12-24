# Payment list. Vite 6, React 19, TypeScript 5.7, MSW 2, Vitest 3

## Commands

dev: `npm run dev` (port 3000, MSW on) | test: `npx vitest run` (one file: `npx vitest run path`) | one step: `npm run test:step1` … `test:step8`
typecheck: `npm run typecheck` | lint: `npm run lint` | build: `npm run build` | browser tests: `npm run test:e2e` (one: `npm run test:e2e -- step1-list`; in Docker: `docker compose up --build --exit-code-from e2e`)
all gates (run before you say you are done): `npm run check`
lock tests: `npm run tests:lock` | unlock (user only): `npm run tests:unlock`

`npm test` runs `npm install` first. Use `npx vitest run` in loops.

## Rules

1. Run `npm run check` before you say that you are done. Show the output.
2. Never edit the challenge contract: `src/App.test.tsx`, `src/constants/i18n.ts`,
   `src/mocks/**`, `public/mockServiceWorker.js`. The PreToolUse hook blocks it. If one seems wrong, stop and tell the user.
3. Every user-facing string comes from `I18N` in `src/constants/i18n.ts`. The contract tests match the exact text.
4. Tests never call a real service. They talk to MSW.
5. Ask before you add or remove a dependency, change the API contract, or send anything outside this repo
   (push, PR, deploy, messages).
6. When `.claude/tests.lock` exists, test files are frozen. If a test seems wrong, stop and tell the user.
7. Do not choose a technology that an ADR in `docs/adr/` leaves `Proposed`. Only the owner accepts an ADR.
8. Never edit generated folders: `node_modules/`, `dist/`, `coverage/`, `.verify/`.

## Read when relevant (plain paths, not @ imports)

| Read                  | When                                                         |
| --------------------- | ------------------------------------------------------------ |
| docs/prd.md           | what the product does; the feature list; design choices      |
| docs/challenge.md     | the original brief: the 8 steps and the API description      |
| docs/architecture.md  | layers, module layout, API contract, mock API facts          |
| docs/flow.md          | how a user action becomes a request and a screen             |
| docs/tech-stack.md    | you pick a library; the choices and why                      |
| docs/adr/             | a decision with alternatives, and its status                 |
| docs/production-strategy.md | checklists: before production, rollout, go to market   |
| docs/design.md        | anything visual: layout, formats, badge colours, messages    |
| docs/ux-scenarios.md  | the scenarios to test, S1 to S22                             |
| docs/testing.md       | why the tests have their shape; gaps in the contract tests   |
| docs/observability.md | logs, events, error boundary, what never to log              |
| docs/conventions.md   | you write code, tests or a commit                            |
| docs/pipeline.md      | the agent workflow, hooks and skills                         |
| docs/agent-notes.md   | first, in each task session: standing facts and traps        |
| docs/tasks/           | the task prompt for the current feature                      |
| docs/wireframes/*.png            | the challenge screenshots (the design)                       |

## Workflows

pstack routes tasks (see docs/pipeline.md). Implement one task: `/poteto-mode implement docs/tasks/NNN-name.md`.
New task: `/create-task <idea>`.
Project skills in `.claude/skills/`: create-task, component-implementation, frontend-test-strategy,
frontend-security, verify, release-checklist.
