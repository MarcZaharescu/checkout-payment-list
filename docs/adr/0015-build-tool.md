# 0015 Build tool

Status: Accepted
Date: 2026-12-23

## Context

Browsers cannot run our TypeScript and React files as we write them. A build tool turns them into plain files
that a browser can load. It also runs the app on our own machine while we work.

The starter already comes with Vite, set up and working. The app is one page with a table, a search, a filter
and pagination. So the question is only: is there a good reason to change?

## Decision drivers

- It starts fast, and shows a change at once.
- It needs little setup.
- It is enough for the features that we plan, and no more.

## Options

1. **Vite.** Already in the starter. It starts fast and needs very little setup.
2. **webpack.** Very flexible, with a plugin for almost everything. More setup, and slower to start.
3. **Turbopack.** Very fast, but it is a part of Next.js. To use it, we must move the app to Next.js.

## Decision

Option 1. We keep Vite.

**Why Vite.** It is already here, it starts fast, and its setup is one short file. The app has few features
and limited complexity, so Vite covers all that we need.

**Why not the others:**

- **webpack** can do more, but we need none of it. We would write and maintain more setup for the same result.
- **Turbopack** brings Next.js with it. One page that runs in the browser does not need that.

## Consequences

Positive:

- No time goes into build setup.
- The tests use the same setup, because Vitest is built on Vite.

Negative:

- Vite makes files for the browser only. Pages that are built on a server need more tools.

## When this can become a problem

| If this happens                                                            | Then look at                               |
| -------------------------------------------------------------------------- | ------------------------------------------ |
| Pages must be built on a server, for search engines or a faster first view | Next.js, which comes with Turbopack        |
| Several teams must release parts of one app separately                     | webpack or Rspack, with Module Federation  |
| The app must join a product that already uses webpack                      | webpack, the same as that product          |
| The app grows a lot, and builds become slow                                | A newer version of Vite first, then Rspack |

None of these is true today.
