# 0001 Hosting

Status: Accepted
Date: 2026-12-22

## Context

Today the app runs only on a developer's machine. To see it, a person must install Node, download the code
and start it. We want a link: a reviewer opens the app in a browser and installs nothing.

Two facts shape the choice:

- **The app is only static files.** The build makes HTML, CSS and JavaScript. No program of ours runs on a
  server, so a simple and cheap host is enough.
- **The page must not be public.** It has the Checkout.com title but is not a Checkout.com service. A person
  who finds it could think that it is real.

## Decision drivers

- A reviewer can open the app from a link, with no account.
- Other people cannot open it.
- We can set the security headers.
- Little to set up and to operate, at no cost.

## Options

1. **Vercel.** Headers in `vercel.json`. Can put each deployment behind a login and give access by link.
2. **Netlify.** Headers in `public/_headers`. A private site on the free plan opens only for its owner.
3. **GitHub Pages.** Free and next to the code. No custom headers.
4. **A container platform**, such as Cloud Run. Runs the image of ADR 0009. An account with billing, and more
   to operate.

## Decision

Option 1.

- Vercel is connected to the owner's own GitHub repo. Each push deploys: `main` to the live URL, other
  branches to a preview.
- The deployments are private: Vercel Authentication with the "All Deployments" scope. Reviewers get one
  Shareable Link.
- We host the app first (task 001), so that each feature gets a preview.
- Since 2026-12-24, Vercel builds and runs the Docker image of ADR 0009, in place of the static files. The live
  app then runs on the same nginx settings that CI tests. Vercel builds the image again, so it is not the same file.

**Why Vercel.** It is the only option here that gives a private link for free, with nothing to operate.

**Why not the others:**

- **Netlify** hosts the page as well as Vercel does, but its free plan cannot share a private site.
- **GitHub Pages** cannot send our security headers, and its pages are public on a free plan.
- **A container platform** is the better choice when the app also has servers of its own.

## Consequences

Positive:

- Reviewers click a link. Each branch gets its own preview.

Negative:

- A push to `main` changes the live demo. Do not push to `main` just before a review.
- Anyone who gets the Shareable Link can open the page. Revoke it when the review ends.
- Vercel can run containers, but this is a beta (December 2026). To go back to static files, set `framework` to
  `vite` in `vercel.json`.
- The container stops when nobody visits, so the first visit after a pause can be slower.
- Vercel sends visitors to port 80 unless the project setting `PORT` is `8080`, for production and for previews.
- Vercel passes no settings to a Docker build. The Sentry address is in the `Dockerfile`, and the release in Sentry
  is `local`.
