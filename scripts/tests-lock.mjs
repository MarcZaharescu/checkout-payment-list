// npm run tests:lock | tests:unlock: freeze test files for implementation (S7). The user runs unlock.
import { existsSync, rmSync, writeFileSync } from "node:fs";

const LOCK = ".claude/tests.lock";
const mode = process.argv[2];

if (mode === "lock") {
  writeFileSync(LOCK, `locked ${new Date().toISOString()}\n`);
  console.log(
    `Test files locked (${LOCK}). Edits by the agent are blocked until \`npm run tests:unlock\`.`,
  );
} else if (mode === "unlock") {
  if (existsSync(LOCK)) rmSync(LOCK);
  console.log("Test files unlocked.");
} else {
  console.error("usage: tests-lock.mjs lock|unlock");
  process.exit(1);
}
