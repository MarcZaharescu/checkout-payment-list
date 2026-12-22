---
name: flow-task
description: Do all open tasks in docs/tasks/ one after the other, each in a new Claude Code session with an empty context. Each one passes the gates and is committed on the current branch. Nothing is pushed. Use when the user types /flow-task. Accepts a maximum number of tasks, "plan", "unlock" or "test".
argument-hint: "[maximum number of tasks | plan | unlock | test]"
disable-model-invocation: true
---

# Flow task

`scripts/run_tasks.py` does the work. It picks the open task (`Status: To do` or `In progress`) with the
lowest number, starts a new `claude` session with `/poteto-mode implement docs/tasks/NNN-name.md`, runs
the gate (`npm run check`), and makes one commit on the current branch. Then it picks the next one, until
no open task is left. It never pushes: the owner pushes after review. `Owner check` means dev complete.

**Do not do the task yourself in this session.** The purpose is to keep this context small. Do not read
the session logs in full.

| Input      | Command from the project folder                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| nothing    | `python3 scripts/run_tasks.py`. All open tasks                                                                                  |
| a number N | `python3 scripts/run_tasks.py --count N`. At most N tasks                                                                       |
| `unlock`   | `python3 scripts/run_tasks.py --unlock`. First removes the test lock that a stopped task left. Only when the owner asked for it |
| `plan`     | `python3 scripts/run_tasks.py --dry-run`. Show the list of tasks and the prompt, and stop                                       |
| `test`     | `python3 -m unittest scripts/test_run_tasks.py`. Tests the runner with fake programs; no real session                           |

## Run

1. Run `git status --short` and `git branch --show-current`. If there are changes, or the repository has no
   commit, show them and ask the user what to do. Do not commit, stash or delete them without an answer.
2. If the branch is `main`, ask the user for a branch name, and create it. The runner commits on the
   current branch.
3. Read the `ADRs:` line of each open task. If an ADR it names has `Status: Proposed` in `docs/adr/`, tell
   the user which decision blocks which task, and stop. A session cannot ask the owner.
4. If `.claude/tests.lock` exists and step 1 found a clean work tree, a stopped task left the lock: add
   `--unlock` to the command. Do not remove the lock yourself.
5. Say which task starts, how many are open (`--dry-run` shows them), and on which branch the commits go.
6. Start the command with `caffeinate -i` before it, as a background command. Wait for its end. Do not poll it.
   If the user asks how far the run is, tell them to type `! python3 scripts/run_tasks.py --status`: it costs no turn.
7. Report the result:
   - **Complete:** the commits, the manual checks and questions for the owner (each new
     `docs/tasks/notes/NNN.md` and each task's Verification), and each line that changed in
     `docs/agent-notes.md` (`git diff`).
   - **Stopped:** the cause, and the last lines of the log that the script names. Suggest the next step.
     Do not start the script again without an answer.

The script stops early if a session fails, the gate fails, the status is not `Owner check`, a session
rewrites history or changes the branch, or a `Needs:` task is not complete. A session that needs an
"Ask first" approval keeps the status, so the script stops and the question is in its notes file.

Never push, never set `Done`, and never run `npm run tests:unlock` yourself.

## Map

Where each thing lives, and what it does. The prompt in `scripts/run_tasks.py` sends each session here.
Keep this table true when a file moves.

**Notes.** Each kind of note has one place. A session never reads all notes, so a note in the wrong place
is lost or costs each later session.

| Kind of note                                                      | Where                                                        | Who reads it                                             | Rule                                                                                                      |
| ----------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Standing fact: a helper, a trap, a rule for all code              | `docs/agent-notes.md`                                        | Each session, first                                      | Correct or delete lines; never add a section for one task. At most 12,000 characters, or the runner stops |
| A fact for one later task                                         | Section "Context" of that task file, as "From task NNN: ..." | That task only                                           | All task files exist already, so write it there                                                           |
| What this task did: decisions, values, owner checks and questions | `docs/tasks/notes/NNN.md`                                    | The owner, `/flow-task` reports, a session that searches | Title "# Task NNN", then at most 20 lines. The runner stops if the file is missing or longer              |
| How a built part works                                            | `docs/architecture.md`, `README.md`                          | A session that changes that part                         | Not a note: the pipeline (S8) updates the docs                                                            |
| A decision with alternatives                                      | `docs/adr/NNNN-name.md`                                      | The owner, the reviewers                                 | Only the owner sets `Accepted`                                                                            |

**Files of the loop.**

| File                          | What it does                                                                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `docs/tasks/NNN-name.md`      | One task, with `Status:`, `Needs:` and `ADRs:` below the title. The runner picks the open task with the lowest number             |
| `.claude/skills/create-task/` | Writes new task files from `template.md`                                                                                          |
| `docs/pipeline.md`            | The stages S1 to S13. A task session runs S4 to S9                                                                                |
| `scripts/run_tasks.py`        | The loop: one new `claude -p` session for each task (Sonnet; `--model opus` for a hard task), then the status, notes, gate, commit |
| `scripts/test_run_tasks.py`   | Tests of the loop with a fake `claude` and a fake gate                                                                            |
| `.mcp.json`                   | The MCP servers of a task session (empty: no global servers)                                                                      |
| `.task-runner/NNN-TIME.log`   | The full session of one task (stream JSON). `-check.log` is its gate. Not in git                                                  |
