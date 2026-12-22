# 002 GitHub Actions

Status: Owner check
Needs: 001
ADRs: 0006, 0013, 0014

## Goal

Each push is checked on a clean machine, and a change that fails does not go live. The owner sees one green or red
result next to each commit.

## Context

- Where: new `.github/workflows/ci.yml`; `package.json` (new script `test:ci`)
- Pattern to copy: none (first workflow). The checks are the scripts in `package.json`.
- Evidence: `npm run check` fails until task 012, because Vitest also runs the step tests of tasks that are not built.
- Decisions already made:
  - GitHub Actions (ADR 0013). The workflow calls `npm` scripts and holds little logic.
  - It runs on each push to any branch. The repo has one owner, so a second run for pull requests adds nothing.
  - Node comes from `.nvmrc`. Install with `npm ci`, with the npm cache.
  - Until task 012, CI runs `test:ci`: our own tests, and the step tests of the finished steps only. It starts with no steps.
    A red result then always means a new fault.
  - Each feature task adds its step to `test:ci`. Task 012 replaces `test:ci` with `npm run check`.
  - A new push stops the older run of the same branch, because the free plan has a monthly limit of minutes.
  - The browser tests join the workflow in task 004.
  - Vercel Deployment Checks wait for the CI result before a change goes live.

## Constraints

- Must: `permissions: contents: read`; each third-party action pinned to a commit SHA; a time limit on each job
- Ask first: each push; any new dependency; a paid GitHub or Vercel plan
- Owner only: set the Deployment Checks in Vercel
- Never: push to `origin` (the starter repo); put a secret in the workflow file; skip a failing check to get a green result

## Definition of Done

- [ ] D1 A push to the `github` remote starts the workflow
- [ ] D2 The workflow runs typecheck, lint, format check, `test:ci` and the build, and passes
- [ ] D3 `test:ci` runs all our own tests, and it fails if one of them fails. It passes while there are no tests yet
- [ ] D4 A test branch with a deliberate type error gets a red result
- [ ] D5 The same change does not go live on Vercel (Deployment Checks)
- [ ] D6 A second push stops the first run of the same branch
- [ ] D7 Tasks 005 to 012 have a "D" item to add their step to `test:ci`, and task 012 has one to change to `npm run check`
- [ ] D8 `docs/pipeline.md` (S11) and `docs/agent-notes.md` describe the workflow
- [ ] D9 Typecheck, lint, format check and `test:ci` pass on this machine

## Verification

1. `npm run test:ci` → all tests pass
2. `gh run list --limit 5` → the run of the last push is `success`
3. `gh run view <run-id> --log-failed` for the test branch of D4 → the type error
4. Vercel dashboard → the deployment of D4 waits or stops

## Out of scope

- Browser tests in CI (task 004), Docker images (task 013)
- Automatic dependency updates, releases and version tags

## Report

- What changed and why; files; each command with output; links to the green and the red run; open questions
