---
name: release-checklist
description: Release steps for this SPA - build, package, deploy a preview, verify it, publish, rollback, and post-release checks (errors, Web Vitals). User-invoked only (S12, S13).
disable-model-invocation: true
---

# release-checklist

Run only when the user asks to release. Every step that pushes, deploys or messages anyone outside this
repo needs the user's explicit confirmation at that moment.

## Not set up yet (fill in when the ADRs are Accepted)

| Item             | Decided in                              | Status   |
| ---------------- | --------------------------------------- | -------- |
| Hosting          | `docs/adr/0001-hosting.md`               | Accepted |
| Packaging        | `docs/adr/0009-packaging.md`             | Accepted |
| Error monitoring | `docs/adr/0002-observability.md`         | Accepted |
| Web Vitals sink  | `docs/adr/0002-observability.md`         | Accepted |
| E2E in CI        | `docs/adr/0007-e2e-tests.md`             | Accepted |

Until these are Accepted, steps marked ⛔ cannot run: stop and tell the user.

## 1. Before release

- [ ] `npm run check` passes on the head commit. Show the output.
- [ ] `npm run test:step1` … `test:stepN` pass for every built step.
- [ ] `npm run build` passes. Note the bundle size from the Vite output.
- [ ] The mock decision of ADR 0012 is built in: the hosted app either starts MSW
      (`VITE_USE_MOCKS=true`, private deployment), or points at a real API. A build that does neither shows
      only errors.

- [ ] The `Dockerfile` has `VITE_SENTRY_DSN`, and `connect-src` in `vercel.json` has the host of that DSN.

## 1b. First release only

- [ ] `Dockerfile`, `nginx.conf`, `.dockerignore` and `vercel.json` exist, and `src/main.tsx` reads
      `VITE_USE_MOCKS`. Docker is installed.
- [ ] `.github/workflows/ci.yml` runs the check, the build and the browser checks (ADR 0013). Vercel
      Deployment Checks wait for it. Push a change that fails, and confirm that it does not go live.
- [ ] Push only to the remote `github`, the owner's own private repo. Never push to `origin`, the starter repo.
- [ ] The Vercel protection scope is "All Deployments" as soon as the project exists. The default leaves
      production domains open.

## 2. Package

- [ ] Vercel builds the `Dockerfile` (`framework` is `container` in `vercel.json`), and its project setting `PORT` is `8080`.
- [ ] Container: run the two commands, then open `http://localhost:8080`. The page shows 5 payments, and
      `curl -I http://localhost:8080` shows the headers of `vercel.json`.

      ```sh
      docker build -t payment-list:$(git rev-parse --short HEAD) .
      docker run --rm -p 8080:8080 payment-list:$(git rev-parse --short HEAD)
      ```

- [ ] Browser tests against the image: `docker compose up --build --exit-code-from e2e`.

## 3. Preview

- [ ] Deploy a preview (ask first). Note its URL and deployment id. The protection scope is "All
      Deployments", and the Shareable Link opens in a private window with no Vercel login.
- [ ] Run `E2E_BASE_URL=<preview-url> npm run test:e2e`. Attach `.verify/report/`. The URL must open without a Vercel login.

- [ ] On the live URL and in the container: payments appear, `pay_404` and `pay_500` show their messages,
      the CSP does not block MSW, and the console has no errors.

## 4. Publish

- [ ] User confirms. Promote the preview or deploy production.

## 5. Monitor (S13), 30 min after publish

- [ ] No new errors in Sentry since the publish. The release is always `local`, so filter by time.
- [ ] Web Vitals at p75: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (Sentry measures them).

## 6. Rollback

1. Promote the previous deployment in Vercel.
2. Open a bug-fix task with `/create-task` and the evidence.

## 7. Learn

- [ ] Run pstack `reflect` or `correct`; move the lesson into docs, a skill, a hook, or a check.
