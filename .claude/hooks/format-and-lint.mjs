// PostToolUse: format the edited file (if Prettier is installed), then lint it. Lint errors go back to the agent (exit 2).
import { spawnSync } from "node:child_process";
import { bin, hasBin, projectDir, readHookInput, relativeToProject } from "./lib.mjs";

const input = await readHookInput();
const rel = relativeToProject(input.tool_input?.file_path);
if (!rel || /^(node_modules|dist|coverage|\.verify|\.task-runner|public)\//.test(rel)) process.exit(0);

const run = (cmd, args) => spawnSync(cmd, args, { cwd: projectDir, encoding: "utf8" });

// Prettier is not in the starter. docs/adr/0006 decides the formatter; until then this step is skipped.
if (hasBin("prettier") && /\.(m?[jt]sx?|css|json|md|ya?ml)$/.test(rel)) {
  run(bin("prettier"), ["--write", "--ignore-unknown", "--log-level", "warn", rel]);
}

if (hasBin("eslint") && /\.m?[jt]sx?$/.test(rel)) {
  const lint = run(bin("eslint"), ["--fix", "--max-warnings=0", rel]);
  if (lint.status !== 0) {
    console.error(`ESLint found problems in ${rel}. Fix them:\n${lint.stdout}${lint.stderr}`);
    process.exit(2);
  }
}
