# 0015 Build tool

Status: Accepted
Date: 2026-12-23

## Context

The app needs a build tool to turn its TypeScript and React files into files that a browser can load. The
starter already comes with **Vite**, which starts fast and needs little setup.

## Decision

We keep Vite, as the starter sets out. The app has few features and limited complexity, so Vite covers what
it needs.

## Consequences

- No time goes into build setup, and the tests use the same tool, because Vitest is built on Vite.
- We look at this again if one of these happens:
  - Pages must be built on a server: Next.js, which comes with Turbopack.
  - Several teams must release parts of the app separately, or it joins a product that uses webpack: webpack.
  - The app grows a lot and builds become slow: a newer Vite first, then Rspack.
