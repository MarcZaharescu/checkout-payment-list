import { existsSync } from "node:fs";
import path from "node:path";

export const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
export const bin = (name) => path.join(projectDir, "node_modules", ".bin", name);
export const hasBin = (name) => existsSync(bin(name));
export const lockFile = path.join(projectDir, ".claude", "tests.lock");
export const testsLocked = () => existsSync(lockFile);

/** Test files frozen during implementation (S7). Keep in sync with scripts/check-test-integrity.mjs. */
export const TEST_FILE_RE = /(^|\/)(tests\/|src\/test\/)|\.(test|spec)\.[cm]?[jt]sx?$/;

/**
 * The challenge contract: the graders' tests, the i18n strings they assert, and the mock API.
 * Always frozen, with or without the lock. See AGENTS.md rule 2.
 */
export const CONTRACT_RE = /^(src\/App\.test\.tsx|src\/constants\/(i18n|index)\.ts|src\/mocks\/.*|public\/mockServiceWorker\.js)$/;

export async function readHookInput() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return {};
  }
}

export function relativeToProject(file) {
  if (!file) return null;
  const rel = path.relative(projectDir, path.resolve(projectDir, file));
  return rel.startsWith("..") || path.isAbsolute(rel) ? null : rel.split(path.sep).join("/");
}
