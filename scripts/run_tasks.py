#!/usr/bin/env python3
"""Does the tasks in docs/tasks/ one after the other, each in a new Claude Code session.

Start:  python3 scripts/run_tasks.py            (until no open task is left)
        python3 scripts/run_tasks.py --dry-run  (shows the plan, changes nothing)
        python3 scripts/run_tasks.py --status   (what runs now, changes nothing)
        caffeinate -i python3 scripts/run_tasks.py   (the Mac does not sleep)
        python3 scripts/run_tasks.py --unlock   (first removes the test lock that a stopped task left)
Stop:   press Ctrl+C. The changes of the present task stay, without a commit.
Logs:   .task-runner/. Notes: docs/tasks/notes/NNN.md for each task, and docs/agent-notes.md.

Each task file has two lines below its title: "Status: To do" (or In progress, Owner check, Done)
and "Needs: 001, 003" (or "Needs: none"). The script picks the open task with the lowest number,
starts a new `claude` session for it, runs the gates, and makes one commit on the current branch.
It never pushes: the owner pushes after review. It stops at the first task that is not complete.
Start it again to continue.
"""
import argparse
import json
import os
import re
import signal
import subprocess
import sys
import time
from pathlib import Path
from typing import List, NamedTuple, Optional

ROOT = Path(__file__).resolve().parents[1]
TASKS = ROOT / "docs" / "tasks"
ADRS = ROOT / "docs" / "adr"
LOGS = ROOT / ".task-runner"
NOTES = TASKS / "notes"
STANDING = ROOT / "docs" / "agent-notes.md"
NOTE_LINES, STANDING_CHARACTERS = 22, 12000
LOCK = ROOT / ".claude" / "tests.lock"
OPEN = ("To do", "In progress")
COMPLETE = ("Owner check", "Done")
TRAILER = "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"

PROMPT = """\
/poteto-mode implement docs/tasks/{file}

This is task {id}: {title}. Rules for this session:

1. Read docs/agent-notes.md (standing facts), then docs/tasks/{file} and the files that it names.
   Earlier tasks put their notes for this task in its section "Context". The notes of each finished
   task are in docs/tasks/notes/NNN.md: search them only for a fact that you need and do not find.
   Open only the files that you will change or whose body you need, and only the sections of
   docs/architecture.md and docs/prd.md that apply. Never edit src/App.test.tsx, src/constants/i18n.ts or
   the mock API in src/mocks/: they are the challenge contract. Do not print whole docs or many whole files at once.
2. Do only this task. Follow docs/pipeline.md stages S4 to S9. Skip S10 and S11: do not push and do not
   open a pull request.
3. Meet each Definition of Done item that an agent can check. Leave manual checks (a screen-reader pass, a check on
   a hosted preview) to the owner, and list them in your notes file.
4. If all agent checks pass, set the line "Status: Owner check" in docs/tasks/{file}. If a check fails and
   you cannot correct it, do not change the status. Say what failed.
   Never set "Done".
5. Write docs/tasks/notes/{id}.md: the title "# Task {id}", then at most 20 lines. Decisions, your values,
   manual checks and questions for the owner, test gaps. Do not repeat what the code or the docs show.
6. A fact for one later task goes in the section "Context" of that task file, as a line that starts
   with "From task {id}:". A standing fact that all later tasks need (a helper, a trap, a rule for all
   code) goes in docs/agent-notes.md. Correct or delete a line that is wrong there. Never add a section
   for this task.

The map in .claude/skills/flow-task/SKILL.md says where each file and each kind of note lives.

Nobody can answer questions during this session. If the task says "Ask first" for a step you need, do not
do that step: keep the status, and write the question in your notes file. If a value is missing, choose
the value that the task suggests, and write it in your notes file.
You can make commits on the current branch. Never push, never amend, rebase or reset commits, never change
the branch, and never run `npm run tests:unlock`. A script runs the gates after you and commits the rest.
Nobody pushes during the run.
Wait for each command that you start. Stop each server that you start.
"""


class Stop(Exception):
    """The loop cannot continue. The text tells the owner why."""


class Task(NamedTuple):
    id: str
    title: str
    file: str
    needs: List[str]
    status: str
    adrs: List[str] = []


def read_tasks() -> List[Task]:
    tasks = []
    for path in sorted(TASKS.glob("[0-9][0-9][0-9]-*.md")):
        text = path.read_text(encoding="utf-8")
        title = re.search(r"^# \d{3} (.+)$", text, re.MULTILINE)
        status = re.search(r"^Status: (.+?)\s*$", text, re.MULTILINE)
        needs = re.search(r"^Needs: (.+?)\s*$", text, re.MULTILINE)
        if not (title and status and needs):
            raise Stop(f"{path.name} needs a '# NNN title' line, a 'Status:' line and a 'Needs:' line.")
        adrs = re.search(r"^ADRs: (.+?)\s*$", text, re.MULTILINE)
        tasks.append(Task(path.name[:3], title.group(1), path.name, re.findall(r"\d{3}", needs.group(1)),
                          status.group(1), re.findall(r"\d{4}", adrs.group(1)) if adrs else []))
    if not tasks:
        raise Stop("No task files found in docs/tasks/.")
    return tasks


def next_task(tasks: List[Task], planned=frozenset()) -> Optional[Task]:
    """The open task with the lowest number. `planned` holds tasks that a dry run counts as complete."""
    task = next((t for t in tasks if t.status in OPEN and t.id not in planned), None)
    if task is None:
        return None
    status = {t.id: t.status for t in tasks}
    missing = [i for i in task.needs if i not in planned and status.get(i) not in COMPLETE]
    if missing:
        raise Stop(f"Task {task.id} needs {', '.join(missing)} first.")
    undecided = [a for a in task.adrs if adr_status(a) != "Accepted"]
    if undecided:
        raise Stop(f"Task {task.id} needs the owner to accept docs/adr/{', '.join(undecided)} first.")
    return task


def adr_status(number: str) -> str:
    found = sorted(ADRS.glob(f"{number}-*.md"))
    if not found:
        return "missing"
    status = re.search(r"^Status: (.+?)\s*$", found[0].read_text(encoding="utf-8"), re.MULTILINE)
    return status.group(1) if status else "no status"


def prompt_for(task: Task) -> str:
    return PROMPT.format(id=task.id, title=task.title, file=task.file)


def git(*args: str) -> str:
    result = subprocess.run(["git", *args], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if result.returncode:
        raise Stop(f"git {args[0]} failed:\n{result.stdout.strip()}")
    return result.stdout.strip()


def require_start_state(unlock: bool = False) -> None:
    if subprocess.run(["git", "rev-parse", "--verify", "-q", "HEAD"], cwd=ROOT, stdout=subprocess.DEVNULL).returncode:
        raise Stop("The repository has no commit yet. Make a first commit before the runner starts.")
    changes = git("status", "--porcelain")
    if changes:
        raise Stop(f"The git work tree is not clean. Commit or remove these changes first:\n{changes}")
    if LOCK.exists():
        if not unlock:
            raise Stop("The test files are locked (.claude/tests.lock). Run `npm run tests:unlock` first, "
                       "or start the runner with --unlock.")
        LOCK.unlink()
        print("Removed the test lock that a stopped task left.", flush=True)


def run_logged(command: List[str], log: Path, minutes: float, cwd: Path = ROOT) -> int:
    """Runs a program and writes its output to the log. A timeout or Ctrl+C also ends its children."""
    with log.open("wb") as output:
        try:
            process = subprocess.Popen(command, cwd=cwd, stdin=subprocess.DEVNULL, stdout=output,
                                       stderr=subprocess.STDOUT, start_new_session=True)
        except OSError as problem:
            raise Stop(f"Cannot start {command[0]}: {problem}")
        try:
            return process.wait(timeout=minutes * 60)
        except subprocess.TimeoutExpired:
            raise Stop(f"{Path(command[0]).name} did not end in {minutes:g} minutes. Log: {log}")
        finally:
            if process.poll() is None:
                end_group(process)


def end_group(process: subprocess.Popen) -> None:
    for sign in (signal.SIGTERM, signal.SIGKILL):
        try:
            os.killpg(process.pid, sign)
            process.wait(timeout=10)
            return
        except subprocess.TimeoutExpired:
            continue
        except ProcessLookupError:
            return


def gates() -> List[tuple]:
    """(name, folder, command) for each gate. Add ("e2e", ROOT, ["npm", "run", "e2e"]) when docs/adr/0007 is accepted."""
    return [("check", ROOT, ["npm", "run", "check"])]


def require_complete(task: Task, log: Path, minutes: float) -> None:
    status = next((t.status for t in read_tasks() if t.id == task.id), "no file")
    if status != "Owner check":
        raise Stop(f"The status of task {task.id} is '{status}', not 'Owner check'. Log: {log}")
    require_notes(task, log)
    for name, folder, command in gates():
        gate_log = log.with_name(f"{log.stem}-{name}.log")
        print(f"  Gate: {' '.join(command)}", flush=True)
        code = run_logged(command, gate_log, minutes, folder)
        if code:
            raise Stop(f"The gate '{' '.join(command)}' failed with exit code {code}. Log: {gate_log}")


def require_notes(task: Task, log: Path) -> None:
    """The map of the notes is in .claude/skills/flow-task/SKILL.md."""
    notes = NOTES / f"{task.id}.md"
    if not notes.exists():
        raise Stop(f"The session wrote no notes file docs/tasks/notes/{task.id}.md. Log: {log}")
    lines = len(notes.read_text(encoding="utf-8").splitlines())
    if lines > NOTE_LINES:
        raise Stop(f"docs/tasks/notes/{task.id}.md has {lines} lines, the limit is {NOTE_LINES}. Shorten it. Log: {log}")
    size = len(STANDING.read_text(encoding="utf-8")) if STANDING.exists() else 0
    if size > STANDING_CHARACTERS:
        raise Stop(f"docs/agent-notes.md has {size} characters, the limit is {STANDING_CHARACTERS}. Shorten it. Log: {log}")


def do_task(task: Task, model: Optional[str], minutes: float) -> None:
    require_start_state()
    LOGS.mkdir(parents=True, exist_ok=True)
    log = LOGS / f"{task.id}-{time.strftime('%Y%m%d-%H%M%S')}.log"
    before, branch = git("rev-parse", "HEAD"), git("branch", "--show-current")
    print(f"Task {task.id}: {task.title}\n  Log: {log}", flush=True)

    command = ["claude", "-p", prompt_for(task), "--permission-mode", "auto", "--output-format", "stream-json", "--verbose",
               # Only the project MCP servers (.mcp.json): the global ones cost context on each turn.
               "--strict-mcp-config", "--mcp-config", str(ROOT / ".mcp.json")]
    if model:
        command += ["--model", model]
    code = run_logged(command, log, minutes)
    if code:
        raise Stop(f"The claude session ended with exit code {code}. Log: {log}")
    if git("branch", "--show-current") != branch:
        raise Stop(f"The session changed the branch. Look at 'git status'. Log: {log}")
    if subprocess.run(["git", "merge-base", "--is-ancestor", before, "HEAD"], cwd=ROOT).returncode:
        raise Stop(f"The session rewrote commits from before the task. Look at 'git log'. Log: {log}")
    require_complete(task, log, minutes)

    # The lock freezes the tests of one task only (docs/pipeline.md S6-S7). The next task writes new tests.
    LOCK.unlink(missing_ok=True)
    git("add", "--all")
    if git("status", "--porcelain"):
        git("commit", "-m", f"Task {task.id}: {task.title}\n\n{TRAILER}")
    commit = git("rev-parse", "--short", "HEAD")
    print(f"  Complete. Commit {commit}", flush=True)


def dry_run(count: float) -> None:
    tasks, planned = read_tasks(), []
    first = None
    while len(planned) < count:
        try:
            task = next_task(tasks, planned)
        except Stop as reason:
            print(f"Then the script stops: {reason}")
            break
        if task is None:
            print("Then no open task is left.")
            break
        first = first or task
        planned.append(task.id)
        print(f"{len(planned):2}. {task.id}  {task.title}")
    if first:
        print(f"\nThe prompt for task {first.id} (the others have the same form):\n\n{prompt_for(first)}")


def runner_running() -> bool:
    """True if a run_tasks.py process of this project, other than this one, is running."""
    found = subprocess.run(["pgrep", "-f", "run_tasks.py"], stdout=subprocess.PIPE, text=True).stdout.split()
    for pid in (p for p in found if int(p) != os.getpid()):
        cwd = subprocess.run(["lsof", "-a", "-p", pid, "-d", "cwd", "-Fn"], stdout=subprocess.PIPE, text=True).stdout
        if any(line[1:] == str(ROOT) for line in cwd.splitlines() if line.startswith("n")):
            return True
    return False


def last_words(log: Path) -> str:
    """The last text that the session wrote, from the end of its stream-JSON log."""
    with log.open("rb") as stream:
        stream.seek(max(0, log.stat().st_size - 400_000))
        lines = stream.read().decode("utf-8", "replace").splitlines()
    for line in reversed(lines):
        try:
            event = json.loads(line)
        except ValueError:
            continue
        if event.get("type") == "result":
            return f"(session ended: {event.get('subtype', '?')})"
        for block in (event.get("message") or {}).get("content") or []:
            if event.get("type") == "assistant" and isinstance(block, dict) and block.get("type") == "text" and block["text"].strip():
                return " ".join(block["text"].split())[:220]
    return ""


def status() -> None:
    """What the runner does now, without a Claude turn: run it with `! python3 <this file> --status`."""
    tasks = read_tasks()
    still = [t for t in tasks if t.status in OPEN]
    complete = sum(1 for t in tasks if t.status in COMPLETE)
    upcoming = f", next {', '.join(t.id for t in still[:5])}" if still else ""
    print(f"Branch {git('branch', '--show-current')}. Tasks: {complete} complete, {len(still)} open{upcoming}.")
    print("Runner: running" if runner_running() else "Runner: not running")
    if LOCK.exists():
        print("Test lock: on (a stopped task left it; --unlock removes it when the work tree is clean).")
    logs = sorted(LOGS.glob("*.log"), key=lambda p: p.stat().st_mtime) if LOGS.is_dir() else []
    sessions = [p for p in logs if re.fullmatch(r"\d{3}-\d{8}-\d{6}\.log", p.name)]
    if logs:
        print(f"Last activity: {logs[-1].name}, {(time.time() - logs[-1].stat().st_mtime) / 60:.0f} min ago")
    if sessions:
        print(f"Last session: task {sessions[-1].name[:3]}. {last_words(sessions[-1]) or '(no text yet)'}")
    changes = git("status", "--porcelain")
    if changes:
        print(f"Uncommitted: {len(changes.splitlines())} files")


def positive(kind):
    def parse(text):
        value = kind(text)
        if not 0 < value < float("inf"):
            raise argparse.ArgumentTypeError("must be more than 0")
        return value
    parse.__name__ = kind.__name__
    return parse


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--count", type=positive(int), metavar="N", help="the most tasks in this run (default: all open tasks)")
    parser.add_argument("--dry-run", action="store_true", help="show the tasks and the prompt, and change nothing")
    parser.add_argument("--status", action="store_true", help="show the tasks, the runner and the last session, and change nothing")
    parser.add_argument("--model", default="sonnet", help="the model for each session (default: sonnet)")
    parser.add_argument("--timeout-minutes", type=positive(float), default=180, metavar="M",
                        help="the most time for one session, and for one gate (default: 180)")
    parser.add_argument("--unlock", action="store_true",
                        help="remove a test lock that a stopped task left, once, before the first task")
    options = parser.parse_args()

    done, count = 0, options.count or float("inf")
    try:
        if options.status:
            status()
            return 0
        if options.dry_run:
            dry_run(count)
            return 0
        if options.unlock:
            require_start_state(unlock=True)
        while done < count:
            task = next_task(read_tasks())
            if task is None:
                print("No open task is left.")
                break
            do_task(task, options.model, options.timeout_minutes)
            done += 1
    except Stop as reason:
        print(f"\nStopped after {done} complete task(s).\n{reason}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print(f"\nStopped by the owner after {done} complete task(s). The changes of the present task stay.", file=sys.stderr)
        return 130
    print(f"{done} task(s) complete.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
