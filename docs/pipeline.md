# Agent pipeline

pstack is the process layer. This repo adds a thin frontend layer: seven project skills, four hooks, and
a task runner.

## Per-task flow

| Stage | What                      | Here                                                                                      |
| ----- | ------------------------- | ----------------------------------------------------------------------------------------- |
| S1    | Clarify (only if unclear) | `/create-task` interviews you (grilling skill), and the decisions go into the task file   |
| S2    | Task prompt               | `/create-task` fills `.claude/skills/create-task/template.md` → `docs/tasks/NNN-name.md`  |
| S3    | Route                     | `/poteto-mode implement docs/tasks/NNN-name.md` → pstack Feature playbook                 |
| S4    | Understand                | pstack `how`, `why`; read the contract (README step, step test, screenshot, mock)         |
| S5    | Design                    | pstack `architect`; skill `component-implementation`; types first in `src/types/payment.ts` |
| S6    | Tests first               | skill `frontend-test-strategy`; commit the failing tests; `npm run tests:lock`            |
| S7    | Implement                 | hooks format, lint and typecheck; tests locked; contract files always locked              |
| S8    | Verify on the real app    | skill `verify` (axe WCAG 2.2 AA, screenshots at 375 and 1280 px)                          |
| S9    | Independent review        | pstack `thermos`; `frontend-security`; `web-design-guidelines`                            |
| S10   | Open the PR               | not in a task session. The owner pushes.                                                  |
| S11   | CI to green               | GitHub Actions (ADR 0013), added in task 002. Until then `npm run check` is the gate.                                                   |
| S12   | Ship                      | skill `release-checklist` (user-invoked)                                                  |
| S13   | Observe and learn         | `release-checklist` monitoring; pstack `reflect`, `correct`                               |

Small task rule: if you can describe the diff in one sentence, skip S1 and S5.

## Before the first task

1. Accept the ADRs in `docs/adr/` that the tasks name. The runner refuses a task whose ADR is `Proposed`.
2. Playwright is installed (ADR 0007). On a new machine, run `npx playwright install chromium`.
3. Run `npx vitest run` and `npm run check` to see the baseline (`docs/testing.md`).

## Run all tasks

```bash
python3 scripts/run_tasks.py --dry-run   # the plan and the prompt
caffeinate -i python3 scripts/run_tasks.py
python3 scripts/run_tasks.py --status    # from another shell, or `! ...` in Claude Code
```

Or type `/flow-task` in Claude Code. Each task runs in a new session with an empty context. The runner
commits on the current branch and never pushes. `main` gets one commit for each task (docs/conventions.md).

## Deterministic gates

| Gate                 | Where                               | What it does                                                                         |
| -------------------- | ----------------------------------- | ------------------------------------------------------------------------------------ |
| PreToolUse contract  | `.claude/hooks/test-lock.mjs`       | Always blocks writes to `src/App.test.tsx`, `src/constants/i18n.ts`, `src/constants/index.ts`, `src/mocks/**`, `public/mockServiceWorker.js`. |
| PreToolUse test lock | `.claude/hooks/test-lock.mjs`       | While `.claude/tests.lock` exists, blocks writes to test files and to the lock.      |
| PostToolUse          | `.claude/hooks/format-and-lint.mjs` | Prettier (ADR 0006) and ESLint `--fix` on the edited file. Lint errors go back to the agent. |
| Stop                 | `.claude/hooks/typecheck.mjs`       | `tsc -b`. Errors block the stop once for each turn.                                  |
| Permissions          | `.claude/settings.json`             | Ask before push, PR, fork, deploy, publish, `npm install`, and `tests:unlock`.       |
| Task runner          | `scripts/run_tasks.py`              | Refuses a task with a `Proposed` ADR. Gate `npm run check`. One commit for each task. |
| Test integrity       | `scripts/check-test-integrity.mjs`  | Fails if a test file loses assertions or gains `.only` or `.skip` against a base ref. |

Lock and unlock: `npm run tests:lock` (the agent, after the S6 commit), and `npm run tests:unlock` (the
user only: `! npm run tests:unlock`).

## Project skills

| Skill                      | Stage   | Specific to this repo                                        |
| -------------------------- | ------- | ------------------------------------------------------------ |
| `create-task`              | S1, S2  | reads the challenge contract; adds `ADRs:`; no feature map   |
| `flow-task`                | all     | no push; checks ADRs; one gate                               |
| `component-implementation` | S5, S7  | SPA only, no server code; styling per ADR 0005; `I18N` rules |
| `frontend-test-strategy`   | S6      | the fixed step tests; the mock's real behaviour              |
| `verify`                   | S8      | Vite dev server with MSW; one journey for each step          |
| `frontend-security`        | S9      | SPA: `VITE_` env, PII in telemetry, host headers             |
| `release-checklist`        | S12, S13 | static host or container; ADR-driven                         |
