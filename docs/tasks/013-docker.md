# 013 Docker image

Status: To do
Needs: 001, 012
ADRs: 0009, 0012

## Goal

If the live link fails, a reviewer can still run the same app on their own machine with two commands.

## Context

- Where: new `Dockerfile`, `nginx.conf` and `.dockerignore`
- Pattern to copy: the headers and cache rules in `vercel.json` (task 001)
- Evidence: the mock API needs HTTPS or `localhost`, so the container does not work through a network IP address over HTTP.
- Decisions already made:
  - Two stages (ADR 0009): the first builds the app with Vite, the second has only nginx and the built files.
  - The nginx image does not run as root, and it listens on port 8080.
  - The image is a demo, so its build has `VITE_USE_MOCKS=true` (ADR 0012).
  - The security headers are the same as in `vercel.json`.

## Constraints

- Must: pinned versions of the base images; Node version from `.nvmrc`; install with `npm ci`
- Ask first: install Docker; publish the image to a registry; each push
- Never: copy `.env*`, `.git` or `node_modules` into the image

## Definition of Done

- [ ] D1 `docker build` completes from a clean copy of the repo
- [ ] D2 The container serves the app at `http://localhost:8080`, and the page shows 5 payments
- [ ] D3 The process in the container does not run as root
- [ ] D4 The security and cache headers are equal to those in `vercel.json`
- [ ] D5 All browser tests pass against the container
- [ ] D6 The final image has no Node, no source code and no `.env` file
- [ ] D7 The `release-checklist` skill has the two commands, and they work as written
- [ ] D8 `npm run check` passes

## Verification

1. `docker build -t payment-list:<git-sha> .` → completes
2. `docker run -p 8080:8080 payment-list:<git-sha>` → the page shows 5 payments
3. `curl -I http://localhost:8080` → the same headers as the Vercel deployment
4. `docker run --rm payment-list:<git-sha> id -u` → not `0`
5. `E2E_BASE_URL=http://localhost:8080 npm run test:e2e` → all tests pass

## Out of scope

- A registry, Kubernetes, scaling, and image scans in CI (`docs/production-strategy.md`)

## Report

- What changed and why; files; each command with output; the image size; open questions
