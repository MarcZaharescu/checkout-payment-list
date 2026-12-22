# 0008 Internationalisation

Status: Accepted
Date: 2026-12-22

## Context

The page shows text: labels, buttons and messages. Today all of it is in English, in one file:
`src/constants/i18n.ts`. The code uses a name such as `I18N.SEARCH_BUTTON`, not the word itself.

That is a good start, but it is only a list of words. It cannot switch language, and it cannot handle
plurals ("1 payment", "2 payments"). A translation library can do both.

Two facts shape the choice:

- **There is one language now.** A library would add code that no user benefits from.
- **We cannot change the file.** The starter supplies it, and the contract tests look for its exact words.

So we must decide if we add a library now, or wait until the product needs a second language.

## Decision drivers

- The contract tests pass with the supplied file.
- No dependency without a benefit to the user.
- A clear path to a second language.

## Options

1. **The supplied constants.** No dependency, and TypeScript checks each key. English only.
2. **`react-i18next`.** Widely used. Plurals, interpolation, and translations loaded per language. Typed
   keys need setup.
3. **FormatJS (`react-intl`).** ICU message syntax, with date and number formatting components. More code
   at each use.
4. **Lingui.** ICU messages that a build step extracts and compiles. Needs changes to the build.

## Decision

Option 1 now. Option 2 when the product needs a second language. The current strings become the English
translation file.

**Why wait.** There is one language, so a library adds code and gives the user nothing. The change later is
small, because all text is already in one file and has a name.

**Why `react-i18next` later.** All three libraries can translate the page. This one needs the smallest change:
a text is one short call, `t("SEARCH_BUTTON")`, close to what we write today. FormatJS needs more code at
each use, and Lingui adds a step to the build.

## Consequences

- No change to the code. Text that the supplied file does not have needs the owner's decision.
- A second language also changes the formats. The date (`dd/MM/yyyy, HH:mm:ss`) and the amount (two
  decimals) are fixed now to match the requirements. `Intl.DateTimeFormat` and `Intl.NumberFormat` format by
  locale and currency. For example, JPY has no decimals.
