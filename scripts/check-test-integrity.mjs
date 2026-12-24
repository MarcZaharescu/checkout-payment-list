// CI gate (G6): tests must not be weakened to make an implementation pass.
// Fails when, compared to the base branch, a test file is deleted, a focus/skip marker is added,
// or a changed test file has fewer assertions than before.
// Usage: node scripts/check-test-integrity.mjs [baseRef]   (default: origin/$GITHUB_BASE_REF or origin/main)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const TEST_FILE_RE =
  /(^|\/)(tests\/|src\/test-utils\/)|\.(test|spec)\.[cm]?[jt]sx?$/;
const MARKER_RE =
  /\b(?:it|test|describe)\.(only|skip|todo|fixme)\b|\b(?:xit|xdescribe|fit|fdescribe)\(/g;
const ASSERT_RE = /\bexpect(?:\.poll)?\(|\bassert\w*\(/g;

const base =
  process.argv[2] ?? `origin/${process.env.GITHUB_BASE_REF || "main"}`;
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const count = (src, re) => (src.match(re) ?? []).length;

let mergeBase;
try {
  mergeBase = git("merge-base", base, "HEAD").trim();
} catch {
  console.log(
    `check-test-integrity: base "${base}" not found; skipping (first commit or shallow clone).`,
  );
  process.exit(0);
}

const problems = [];
const changes = git(
  "diff",
  "--name-status",
  "--no-renames",
  `${mergeBase}...HEAD`,
)
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((line) => line.split("\t"))
  .filter(([, file]) => TEST_FILE_RE.test(file));

for (const [status, file] of changes) {
  if (status === "D") {
    problems.push(`${file}: test file deleted`);
    continue;
  }
  const after = readFileSync(file, "utf8");
  const before = status === "A" ? "" : git("show", `${mergeBase}:${file}`);
  const addedMarkers = count(after, MARKER_RE) - count(before, MARKER_RE);
  if (addedMarkers > 0)
    problems.push(
      `${file}: adds ${addedMarkers} .only/.skip/.todo/.fixme marker(s)`,
    );
  const lostAssertions = count(before, ASSERT_RE) - count(after, ASSERT_RE);
  if (lostAssertions > 0)
    problems.push(`${file}: removes ${lostAssertions} assertion(s)`);
}

if (problems.length) {
  console.error(
    "Test integrity check failed. A human reviewer must approve weakened tests:\n- " +
      problems.join("\n- "),
  );
  process.exit(1);
}
console.log(
  `check-test-integrity: ${changes.length} changed test file(s), no weakening found.`,
);
