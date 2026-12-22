// PreToolUse: block edits to the challenge contract (always) and to test files while .claude/tests.lock exists.
import { CONTRACT_RE, readHookInput, relativeToProject, TEST_FILE_RE, testsLocked } from "./lib.mjs";

const input = await readHookInput();
const toolInput = input.tool_input ?? {};

const deny = (target, why) => {
  console.error(`BLOCKED: ${target}. ${why} If you think it must change, stop and tell the user.`);
  process.exit(2);
};
const CONTRACT_WHY = "This file is the challenge contract (graders' tests, i18n strings, mock API). Change your code instead.";
const LOCK_WHY =
  "Test files are locked: they were committed in S6 and must not change during implementation. " +
  "Only the user runs `npm run tests:unlock`.";

if (input.tool_name === "Bash") {
  const cmd = String(toolInput.command ?? "");
  const writes = /(>|\btee\b|\bsed\s+-i|\bperl\s+-pi|\brm\b|\bmv\b|\bcp\b|\bgit\s+(checkout|restore)\b)/;
  const touchesContract = /src\/App\.test\.tsx|src\/constants\/(i18n|index)\.ts|src\/mocks\/|mockServiceWorker\.js/;
  const touchesTests = /\.(test|spec)\.[cm]?[jt]sx?\b|(^|[\s"'])(tests|src\/test)\//;
  if (writes.test(cmd) && touchesContract.test(cmd)) deny("shell command writes a contract file", CONTRACT_WHY);
  if (!testsLocked()) process.exit(0);
  if (/tests\.lock|tests:unlock/.test(cmd)) deny(".claude/tests.lock", LOCK_WHY);
  if (writes.test(cmd) && touchesTests.test(cmd)) deny("shell command writes a test path", LOCK_WHY);
  process.exit(0);
}

const rel = relativeToProject(toolInput.file_path ?? toolInput.notebook_path);
if (rel && CONTRACT_RE.test(rel)) deny(rel, CONTRACT_WHY);
if (!testsLocked()) process.exit(0);
if (rel === ".claude/tests.lock") deny(rel, LOCK_WHY);
if (rel && TEST_FILE_RE.test(rel)) deny(rel, LOCK_WHY);
