// Stop: run the typechecker before the agent may finish. Errors go back to the agent (exit 2).
// `tsc -b` follows the project references in tsconfig.json; both projects set noEmit.
import { spawnSync } from "node:child_process";
import { bin, projectDir, readHookInput } from "./lib.mjs";

const input = await readHookInput();
if (input.stop_hook_active) process.exit(0); // already blocked once this turn; do not loop

const tsc = spawnSync(bin("tsc"), ["-b", "--pretty", "false"], { cwd: projectDir, encoding: "utf8" });
if (tsc.status !== 0) {
  const out = `${tsc.stdout}${tsc.stderr}`.trim().split("\n").slice(0, 40).join("\n");
  console.error(`Typecheck failed. Fix these errors before you finish:\n${out}`);
  process.exit(2);
}
