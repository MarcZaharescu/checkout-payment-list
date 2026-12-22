---
name: create-task
description: Turn a feature or bug idea into a task prompt in docs/tasks/NNN-name.md. Researches the repo, interviews the user with the grilling skill about goal, context, decisions, constraints and Definition of Done, then fills template.md. Use for /create-task or "write a task for …". Pipeline stages S1 + S2.
argument-hint: <one-line idea, e.g. "filters in the URL">
---

# create-task

Produce one task prompt that an agent can implement without guessing. The output follows
[template.md](template.md); read it first, since its notes say what each section is for.

This skill plans; it does not implement. Do not edit code, tests or other docs except where step 5 says.

## 1. Research before asking

Facts are yours to find; only decisions go to the user. Before the first question:

- Read `docs/prd.md` (where the idea fits, existing features), `docs/architecture.md`, and the code the idea
  touches. Read the two most recent `docs/tasks/NNN-*.md` for the expected level of detail.
- Read `docs/agent-notes.md` (standing facts), and search `docs/tasks/notes/` for the parts the idea
  touches. Put a note that only this task needs in its Context, as "From task NNN: ...".
- Read the challenge contract for the idea: the README step, its `describe("App - Step N")` block in
  `src/App.test.tsx`, the strings in `src/constants/i18n.ts`, the screenshot in `docs/wireframes/*.png`, and the
  mock behaviour in `src/mocks/handlers.ts` ("Mock API facts" in docs/architecture.md).
- Use the module layout in `docs/architecture.md` to find the code. In Where, name the files that the task
  changes or uses, and the existing files to open first.
- List the ADRs in `docs/adr/` that the task depends on. If one is `Proposed`, the task cannot run in
  `/flow-task` until the owner accepts it: say so in the interview.
- Find the next free number in `docs/tasks/`.
- Draft what you can already fill: Where, Pattern to copy, Evidence, the standard Constraints from
  AGENTS.md, and candidate Definition of Done items.

If the idea is empty, ask for it in one line and stop.

## 2. Interview with the grilling skill

Invoke the `grilling` skill (the Skill tool cannot start `grill-me`, which only delegates to it). Seed its
design tree with the template's sections, in this order of dependency:

1. **Goal**: who the user is, what they can do afterwards, why now.
2. **Scope**: what is in and what is explicitly out (feeds Out of scope).
3. **Decisions**: each open design choice you found in step 1 (behavior, states, data, API shape, URL,
   copy). Give your recommendation with the reason from the code.
4. **Constraints**: only task-specific Must / Ask first / Never beyond AGENTS.md.
5. **Definition of Done**: propose numbered items D1…Dn, each observable with a pass/fail check and a test
   layer. Make sure loading, empty and error states, invalid input and limits are each either a D item
   or out of scope. Always include the a11y item, the `npm run test:stepN` item and the `npm run check` item.
   Add an observability item when the task adds a request, an error path or a user action
   (docs/observability.md).
6. **Verification**: the `verify` journey ids, viewports, any manual check.

Small task rule (docs/pipeline.md): if the diff fits in one sentence, ask one round covering Goal, the
decisions and the DoD together, and skip the rest.

Stop interviewing when every section is filled or marked "none" and the user confirms the shared
understanding.

## 3. Show the draft

Show the full task in the reply. Make every edit the user asks for. Do not write the file before they
approve it.

## 4. Write the task

- Path: `docs/tasks/NNN-kebab-name.md`. Fill template.md and delete its `<!-- -->` notes and any unused
  placeholder lines.
- Decisions carry their reason. DoD items start unchecked (`- [ ]`).
- Run `npx prettier --write` on the file.

## 5. Register it

- Add a row to the feature table in `docs/prd.md` with status `Planned` and the task path, plus a short
  `### Fn` section listing the behaviors. This is the only other file the skill edits.
- Tasks 001–004 and 013 are setup. The challenge steps have tasks 005–012. A new task takes the next free number and names its
  `Needs:`.

## 6. Hand off

End with the task path and the command to implement it. Tasks run through `/poteto-mode` routing (the
session hook is off, so the user types it), or all open tasks in a row with `/flow-task`:

- Feature or UI change: `/poteto-mode implement docs/tasks/NNN-name.md` → pstack Feature playbook
- Bug: `/poteto-mode fix docs/tasks/NNN-name.md` → pstack Bug fix playbook

Do not start implementing in the same turn.
