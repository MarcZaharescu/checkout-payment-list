# NNN <Feature name>

Status: To do
Needs: <task numbers that must be complete first, for example 002, 004, or none>
ADRs: <docs/adr numbers, for example 0003, 0005, or none>

<!--
Task prompt for one feature or fix (pipeline stage S2). An agent implements from this file alone, so
everything it needs and is not allowed to guess goes here. The HTML comments explain each section;
delete them in the finished task.
Title: NNN = next free number in docs/tasks/, name in the user's words.
Status and Needs: read by scripts/run_tasks.py (/flow-task). Status is To do, In progress, Owner check or Done.
ADRs: the docs/adr/ records this task depends on. Each must be Accepted before the task runs.
-->

## Goal

<!--
What the user can see or do afterwards, and why it matters. One to three sentences, written from the
user's side ("A customer can …"), not the code's. No implementation details.
-->

<The outcome that a user can see, and why it matters.>

## Context

<!--
What an implementer would otherwise have to discover or guess.
- Where: the files and folders the change lives in.
- Pattern to copy: an existing file that already solves a similar problem ("none" if it is the first).
- Evidence: bug reports, errors, screenshots, logs, seed data, links. Quote, do not paraphrase.
- Decisions already made: every choice settled in the interview, each with a short reason. This is the
  most important list: anything not here is the implementer's call.
-->

- Where: <files or folders>
- Pattern to copy: <file>
- Contract: README step <N>; `src/App.test.tsx` "Step <N>"; `npm run test:step<N>`; screenshot `docs/wireframes/<name>.png`
- Evidence: <error, screenshot, logs, link>
- Decisions already made:
  - <decision> (<why>)

## Constraints

<!--
Hard limits on the solution. Start from the AGENTS.md rules; add only what is specific to this task.
- Must: components, tokens, types and conventions to use.
- Ask first: things that need the user's OK mid-task (new dependency, public API shape, messages
  outside the repo).
- Never: forbidden moves (edit locked tests, touch generated folders, call real providers in tests).
-->

- Must: <design-system components, conventions>
- Ask first: <new dependency, API change, message outside this repo>
- Never: <edit tests after lock, edit src/App.test.tsx, src/constants/*.ts or src/mocks/**, touch generated files>

## Definition of Done

<!--
Numbered, observable items. Each has a pass/fail check a test or a person can run, and maps to a
test layer (unit, RTL + MSW integration, contract step test, Playwright e2e). Cover the happy path, then loading, empty
and error states, then edge cases (invalid input, limits). Always end with the a11y item, the
step-test item, the gates item and the commit item. Bad: "filters work well". Good: "Choosing USD shows only USD rows".
-->

- [ ] D1 <observable behavior>
- [ ] D2 <empty, error and loading states>
- [ ] D3 keyboard and screen reader work (axe clean, WCAG 2.2 AA)
- [ ] D4 `npm run test:step<N>` and every earlier step pass
- [ ] D5 tests cover each item; `npm run check` passes
- [ ] D6 the commit is on the current branch. Nobody pushes

## Verification

<!--
How to prove it on the real app: commands to run, routes or URLs to open, viewports. Add any manual
check a test cannot make (for example a screen-reader pass).
-->

- Run: `npm run check`, `npm run test:step<N>`, `npm run verify -- --journey=<id>` - viewports 375 px and 1280 px
- If a test seems wrong, stop and tell me.

## Out of scope

<!--
What not to change, even if it is tempting: neighbouring features, refactors, follow-ups raised in the
interview. Name each one, so the implementer does not have to guess where the task ends.
-->

- <what not to change>

## Report

<!-- What the implementer hands back. Usually keep as is. -->

- What changed and why; files; each command with output; screenshots; open questions
