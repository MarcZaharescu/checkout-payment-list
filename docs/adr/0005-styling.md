# 0005 Styling

Status: Accepted
Date: 2026-12-22

## Context

The page needs a consistent look that matches the design screenshots. The starter came with two different
tools for this:

- **Tailwind.** Short class names in the markup. The page header used it, and the starter's README names it.
- **styled-components.** Styles written in JavaScript. A file of ready-made parts used it: the table, the
  buttons, the badge and the message boxes.

Two tools for one job cause problems. A developer must look in two places to find a style, must know both,
and must choose one for each new part. The user downloads both.

So we must pick one. The ready-made parts make styled-components quicker to start with. Tailwind has less to
download and run in the browser.

## Decision drivers

- One styling system. Two systems mean two places to look for each style.
- The starter's README (`docs/challenge.md`) lists Tailwind for styling. It does not list styled-components.
- A strict Content Security Policy.
- The page matches the design screenshots.

## Options

1. **styled-components.** Reuse `components.tsx`. Fast to build. But it adds styles in the browser at run
   time, and the Tailwind layout in `App.tsx` must move or stay as a second system.
2. **Tailwind only.** Styles sit next to the markup, and the build writes one static CSS file with only the
   classes in use. The starter parts must be written again as Tailwind classes.
3. **CSS Modules.** Ordinary CSS in one file for each component. The build makes each class name unique, so
   styles do not clash. Vite supports them with nothing to install. But the Tailwind layout in `App.tsx`
   must move, and we must define our own set of colours and sizes.

## Decision

Option 2.

**Why Tailwind and not styled-components.** Tailwind makes one CSS file when we build the app.
styled-components makes the styles in the user's browser, so the user downloads and runs more code, and a
strict security policy is harder to set.

**Why Tailwind and not CSS Modules.** This is the closest choice. Both make plain CSS when we build, and both
keep styles from clashing. Tailwind is already set up and used in the page layout, and it comes with a
ready set of colours and sizes. With CSS Modules, we would first remove Tailwind and then define that set.
CSS Modules are the better choice for a team that prefers ordinary CSS and short markup.

## Consequences

Positive:

- One system, and no styling code runs in the browser.
- The CSP needs no exception for styles that a library adds at run time.

Negative:

- Long class lists. A repeated list becomes a component, not a copied string.
- The starter parts are written again. Their colours and sizes stay (`docs/design.md`).
- The starter rules for `button`, `span`, `h1` and other elements in `src/index.css` changed our parts, so they are removed.
