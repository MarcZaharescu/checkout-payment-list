# 0006 Lint and format

Status: Accepted
Date: 2026-12-22

## Context

Two tools keep code healthy. A **linter** finds likely mistakes before anyone runs the code. A **formatter**
gives all code the same layout, so a review shows real changes and not moved spaces.

The starter has a linter, ESLint, and no formatter. ESLint failed on the untouched starter, with 7 errors.
That is a problem: if the check always fails, nobody sees a new mistake. The errors were in two groups:

- **Five were in files that we do not change**: the contract tests and the mock API
  (`src/App.test.tsx` and `src/mocks/handlers.ts`). They are about style, not faults.
- **Two were in our own code**: empty types that the first feature fills in.

The two tools must work together, because both can have rules about layout. So we choose them as a pair.

## Decision drivers

- The check passes, so a new mistake is easy to see.
- Our own code keeps the strict rules, and has one layout.
- The supplied files do not change.

## Options

1. **ESLint + Prettier.** ESLint is in place. Prettier adds the layout, with few settings.
2. **oxlint + Prettier.** A much faster linter. It replaces the ESLint settings of the starter.
3. **Biome.** One fast tool for both jobs. It replaces the ESLint settings of the starter.
4. **ESLint only.** Nothing to add. The layout drifts, or we maintain a rule for each part of it.

## Decision

Option 1.

- Two ESLint rules are off, only for the test file and the mock folder that the starter supplies.
- Prettier uses its default settings, and `.prettierignore` lists the supplied files.
- `eslint-config-prettier` turns off the ESLint rules about layout, so the tools do not disagree.
- `npm run format` corrects the layout. `npm run check` fails on a lint error or a file with a wrong layout.

**Why this pair.** The starter has ESLint set up, with rules for React, so we add only the missing part.
ESLint checks this project in about a second, so a faster tool gains nothing.

**Why not the others:**

- **oxlint and Biome** save time in a large project. Here we would do the set-up again for no gain. Biome is
  a good choice for a new project, because it is one tool in place of two.
- **ESLint only** leaves the layout to each person's editor.

We could correct the five errors in the supplied files. We do not, because they are the acceptance contract,
and an unchanged copy proves that our code meets it.

## Consequences

- Positive: a new error is easy to see, and a review shows only real changes.
- Negative: two tools with two sets of settings, and a list of files to skip.
- Negative: ESLint does not report those two kinds of problem in the supplied files.
