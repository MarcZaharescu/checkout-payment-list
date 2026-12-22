"""Tests for run_tasks.py with a temporary repository and fake claude, npm and python3 programs.

Run from the project folder: python3 -m unittest scripts/test_run_tasks.py
"""
import json
import os
import shutil
import signal
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().with_name("run_tasks.py")

FAKE_CLAUDE = r"""
import json, os, pathlib, re, subprocess, sys, time
box = pathlib.Path(os.environ["FAKE_BOX"])
with (box / "calls.jsonl").open("a") as calls: calls.write(json.dumps(sys.argv[1:]) + "\n")
task = re.search(r"This is task (\d{3})", " ".join(sys.argv)).group(1)
plan = json.loads((box / "behaviour.json").read_text()).get(task, "ok")
pathlib.Path(f"work-{task}.txt").write_text("work")
if plan == "exit": sys.exit(3)
if plan == "hang": time.sleep(60)
if plan == "lock": pathlib.Path(".claude/tests.lock").write_text("locked")
own = next(pathlib.Path("docs/tasks").glob(task + "-*.md"))
if plan != "no-status": own.write_text(own.read_text().replace("Status: To do", "Status: Owner check"))
if plan != "no-notes":
    pathlib.Path("docs/tasks/notes").mkdir(exist_ok=True)
    pathlib.Path(f"docs/tasks/notes/{task}.md").write_text(f"# Task {task}\n" + ("line\n" * 30 if plan == "long-notes" else ""))
if plan == "commits": subprocess.run(["git", "add", "-A"], check=True); subprocess.run(["git", "commit", "-qm", "tests " + task], check=True)
if plan == "rewrites": subprocess.run(["git", "commit", "-q", "--amend", "-m", "changed"], check=True)
if plan == "branch": subprocess.run(["git", "checkout", "-qb", "other"], check=True)
"""
FAKE_GATE = r"""
import json, os, pathlib, sys
box = pathlib.Path(os.environ["FAKE_BOX"])
with (box / "gates.jsonl").open("a") as calls: calls.write(json.dumps([pathlib.Path.cwd().name, *sys.argv[1:]]) + "\n")
sys.exit(2 if (box / ("fail-" + sys.argv[-1])).exists() else 0)
"""


class RunTasksTests(unittest.TestCase):
    def setUp(self):
        self.box = Path(tempfile.mkdtemp()).resolve()
        self.addCleanup(shutil.rmtree, self.box)
        self.repo, programs = self.box / "repo", self.box / "programs"
        for folder in (self.repo / "scripts", self.repo / "docs/tasks", self.repo / ".claude", programs):
            folder.mkdir(parents=True)
        shutil.copy(SCRIPT, self.repo / "scripts")
        (self.repo / ".gitignore").write_text("/.task-runner/\n.claude/tests.lock\n__pycache__/\n")
        (self.repo / "package.json").write_text("{}\n")
        for name, code in (("claude", FAKE_CLAUDE), ("npm", FAKE_GATE), ("python3", FAKE_GATE)):
            (programs / name).write_text(f"#!{sys.executable}\n{code}")
            (programs / name).chmod(0o755)
        self.env = {**os.environ, "PATH": f"{programs}{os.pathsep}{os.environ['PATH']}", "FAKE_BOX": str(self.box),
                    "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1",
                    "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
        self.behave()
        self.write_tasks([("001", "none"), ("002", "001"), ("003", "001, 002")])
        self.git("init", "-q")
        self.commit_all("start")
        self.git("init", "-q", "--bare", str(self.box / "github"))
        self.git("remote", "add", "origin", str(self.box / "github"))

    def pushed(self):
        log = subprocess.run(["git", "log", "--reverse", "--format=%s", "main"], cwd=self.box / "github", env=self.env,
                             stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True).stdout
        return log.splitlines()[1:]

    def write_tasks(self, rows, status="To do"):
        for path in (self.repo / "docs/tasks").glob("*.md"):
            path.unlink()
        for i, needs in rows:
            (self.repo / f"docs/tasks/{i}-x.md").write_text(f"# {i} Learner does {i}\n\nStatus: {status}\nNeeds: {needs}\n")

    def behave(self, **tasks):
        (self.box / "behaviour.json").write_text(json.dumps({key[1:]: value for key, value in tasks.items()}))

    def git(self, *args):
        return subprocess.run(["git", *args], cwd=self.repo, env=self.env, check=True, stdout=subprocess.PIPE, text=True).stdout.strip()

    def commit_all(self, message):
        self.git("add", "-A")
        self.git("commit", "-qm", message)

    def run_script(self, *args):
        return subprocess.run([sys.executable, "scripts/run_tasks.py", *args], cwd=self.repo, env=self.env,
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=60)

    def calls(self, name="calls.jsonl"):
        file = self.box / name
        return [json.loads(line) for line in file.read_text().splitlines()] if file.exists() else []

    def started(self):
        return [call[1].split("This is task ")[1][:3] for call in self.calls()]

    def commits(self):
        return self.git("log", "--reverse", "--format=%s").splitlines()[1:]

    def assert_stops(self, result, text, commits=()):
        self.assertEqual(result.returncode, 1, result.stdout)
        self.assertIn(text, result.stdout)
        self.assertEqual(self.commits(), list(commits))

    def test_each_task_has_a_new_session_gates_and_one_commit(self):
        result = self.run_script()
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertEqual(self.started(), ["001", "002", "003"])
        self.assertEqual(self.commits(), [f"Task {i}: Learner does {i}" for i in ("001", "002", "003")])
        self.assertEqual(self.calls("gates.jsonl"), [["repo", "run", "check"]] * 3)
        self.assertEqual(self.git("status", "--porcelain"), "")
        self.assertIn("Co-Authored-By:", self.git("log", "-1", "--format=%B"))
        for call in self.calls():
            self.assertFalse({"--resume", "-r", "--continue", "-c", "--fork-session"} & set(call))
            self.assertEqual(call[call.index("--permission-mode") + 1], "auto")
            self.assertTrue(call[1].startswith("/poteto-mode implement docs/tasks/"))

    def test_the_runner_never_pushes(self):
        self.assertEqual(self.run_script().returncode, 0)
        self.assertEqual(self.pushed(), [])


    def test_count_and_model(self):
        self.assertEqual(self.run_script("--count", "1", "--model", "opus").returncode, 0)
        self.assertEqual(self.started(), ["001"])
        self.assertEqual(self.calls()[0][-2:], ["--model", "opus"])

    def test_sonnet_is_the_first_model(self):
        self.assertEqual(self.run_script("--count", "1").returncode, 0)
        self.assertEqual(self.calls()[0][-2:], ["--model", "sonnet"])

    def test_prompt_names_the_notes_and_not_the_handoff(self):
        self.assertEqual(self.run_script("--count", "1").returncode, 0)
        prompt = self.calls()[0][1]
        self.assertIn("docs/agent-notes.md", prompt)
        self.assertIn("docs/tasks/notes/001.md", prompt)
        self.assertNotIn("handoff", prompt)

    def test_missing_or_long_notes_stop_before_the_gates(self):
        for plan, text in (("no-notes", "wrote no notes file docs/tasks/notes/001.md"), ("long-notes", "31 lines, the limit is 22")):
            with self.subTest(plan):
                self.behave(_001=plan)
                result = self.run_script()
                self.assertEqual(result.returncode, 1, result.stdout)
                self.assertIn(text, result.stdout)
                self.git("reset", "-q", "--hard")
                self.git("clean", "-fdq")

    def test_session_commits_are_kept(self):
        self.behave(_001="commits")
        self.assertEqual(self.run_script("--count", "1").returncode, 0)
        self.assertEqual(self.commits(), ["tests 001"])

    def test_test_lock_is_removed_after_a_complete_task(self):
        self.behave(_001="lock")
        self.assertEqual(self.run_script().returncode, 0)
        self.assertEqual(self.started(), ["001", "002", "003"])
        self.assertFalse((self.repo / ".claude/tests.lock").exists())

    def test_lock_before_the_run_stops(self):
        (self.repo / ".claude/tests.lock").write_text("locked")
        self.assert_stops(self.run_script(), "tests:unlock")
        self.assertEqual(self.calls(), [])

    def test_unlock_removes_the_lock_of_a_stopped_task(self):
        (self.repo / ".claude/tests.lock").write_text("locked")
        result = self.run_script("--unlock")
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertIn("Removed the test lock", result.stdout)
        self.assertEqual(self.started(), ["001", "002", "003"])

    def test_unlock_keeps_the_lock_when_the_run_cannot_start(self):
        (self.repo / ".claude/tests.lock").write_text("locked")
        (self.repo / "new.txt").write_text("x")
        self.assert_stops(self.run_script("--unlock"), "not clean")
        self.assertTrue((self.repo / ".claude/tests.lock").exists())

    def test_unlock_with_dry_run_keeps_the_lock(self):
        (self.repo / ".claude/tests.lock").write_text("locked")
        self.assertEqual(self.run_script("--unlock", "--dry-run").returncode, 0)
        self.assertTrue((self.repo / ".claude/tests.lock").exists())

    def test_failed_session_stops_the_loop_and_keeps_the_changes(self):
        self.behave(_002="exit")
        result = self.run_script()
        self.assert_stops(result, "exit code 3", ["Task 001: Learner does 001"])
        self.assertIn(".task-runner/002-", result.stdout)
        self.assertTrue((self.repo / "work-002.txt").exists())

    def test_starts_again_with_the_next_task(self):
        self.behave(_002="exit")
        self.run_script()
        self.git("clean", "-fdq")
        self.behave()
        self.assertEqual(self.run_script().returncode, 0)
        self.assertEqual(self.started(), ["001", "002", "002", "003"])
        self.assertEqual(len(self.commits()), 3)

    def test_wrong_status_stops(self):
        self.behave(_001="no-status")
        self.assert_stops(self.run_script(), "not 'Owner check'")
        self.assertEqual(self.calls("gates.jsonl"), [])

    def test_a_proposed_adr_stops_before_the_session(self):
        (self.repo / "docs/adr").mkdir()
        (self.repo / "docs/adr/0003-x.md").write_text("# 0003 X\n\nStatus: Proposed\n")
        path = self.repo / "docs/tasks/001-x.md"
        path.write_text(path.read_text() + "ADRs: 0003\n")
        self.commit_all("adr")
        result = self.run_script()
        self.assertEqual(result.returncode, 1, result.stdout)
        self.assertIn("accept docs/adr/0003", result.stdout)
        self.assertEqual(self.started(), [])
        (self.repo / "docs/adr/0003-x.md").write_text("# 0003 X\n\nStatus: Accepted\n")
        self.commit_all("accept")
        self.assertEqual(self.run_script("--count", "1").returncode, 0)
        self.assertEqual(self.started(), ["001"])

    def test_rewritten_history_stops(self):
        self.behave(_001="rewrites")
        self.assertIn("rewrote commits", self.run_script().stdout)

    def test_changed_branch_stops(self):
        self.behave(_001="branch")
        self.assertIn("changed the branch", self.run_script().stdout)

    def test_failed_gate_stops(self):
        (self.box / "fail-check").touch()
        self.assert_stops(self.run_script(), "'npm run check' failed with exit code 2")

    def test_timeout_stops(self):
        self.behave(_001="hang")
        self.assert_stops(self.run_script("--timeout-minutes", "0.03"), "did not end in")

    def test_ctrl_c_stops_the_session(self):
        self.behave(_001="hang")
        runner = subprocess.Popen([sys.executable, "scripts/run_tasks.py"], cwd=self.repo, env=self.env,
                                  stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        limit = time.time() + 20
        while not (self.repo / "work-001.txt").exists() and time.time() < limit:
            time.sleep(0.05)
        runner.send_signal(signal.SIGINT)
        output, _ = runner.communicate(timeout=20)
        self.assertEqual(runner.returncode, 130, output)
        self.assertEqual(self.commits(), [])

    def test_dirty_work_tree_stops(self):
        (self.repo / "new.txt").write_text("x")
        self.assert_stops(self.run_script(), "not clean")
        self.assertEqual(self.calls(), [])

    def test_repository_without_commits_stops(self):
        shutil.rmtree(self.repo / ".git")
        self.git("init", "-q")
        self.assertIn("no commit yet", self.run_script().stdout)
        self.assertEqual(self.calls(), [])

    def test_task_in_progress_is_the_current_task(self):
        self.write_tasks([("001", "none"), ("002", "none")], status="In progress")
        self.commit_all("started by hand")
        self.behave(_001="exit")
        self.assertEqual(self.run_script().returncode, 1)
        self.assertEqual(self.started(), ["001"])

    def test_complete_tasks_are_skipped(self):
        self.write_tasks([("001", "none")], status="Owner check")
        (self.repo / "docs/tasks/002-x.md").write_text("# 002 Learner does 002\n\nStatus: To do\nNeeds: 001\n")
        self.commit_all("one done")
        self.assertEqual(self.run_script().returncode, 0)
        self.assertEqual(self.started(), ["002"])

    def test_missing_dependency_stops(self):
        self.write_tasks([("001", "002"), ("002", "none")])
        self.commit_all("new list")
        self.assertIn("Task 001 needs 002 first", self.run_script().stdout)
        self.assertEqual(self.calls(), [])

    def test_task_file_without_status_stops(self):
        (self.repo / "docs/tasks/004-x.md").write_text("# 004 No status\n")
        self.commit_all("bad file")
        self.assertIn("004-x.md needs", self.run_script().stdout)

    def test_dry_run_changes_nothing(self):
        result = self.run_script("--dry-run")
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertIn(" 3. 003", result.stdout)
        self.assertIn("This is task 001", result.stdout)
        self.assertEqual(self.calls(), [])
        self.assertEqual(self.git("status", "--porcelain"), "")
        self.assertFalse((self.repo / ".task-runner").exists())


if __name__ == "__main__":
    unittest.main()
