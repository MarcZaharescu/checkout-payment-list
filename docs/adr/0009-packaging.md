# 0009 Packaging

Status: Accepted
Date: 2026-12-22

## Context

A link shows the app, but it depends on one hosting company. We also want a package: one file that has the
app and all it needs to run. Anyone can start it on a laptop or a server, and get the same result.

The app is static files, so the package needs only two things: the files, and a small web server that sends
them to the browser. We must choose the kind of package and the web server.

## Decision drivers

- The same package runs on a laptop, in a test system and in production.
- It is small, and holds only what it needs.
- It sends the security headers.
- A new person in the team can understand it quickly.

## Options

1. **Docker image with nginx.** Small, and very widely known. Its settings file takes some care.
2. **Docker image with Caddy.** The same idea, with a shorter settings file. Fewer people know it.
3. **Docker image with a Node server.** Familiar to frontend developers. The image must also hold Node.

`vite preview` is not an option. Vite makes it for a quick local check, not for production.

## Decision

Option 1. The first stage of the image builds the app with Vite. The second stage has only nginx and the
built files. We use the nginx image that does not run as root.

**Why nginx.** More people know it, so more people can review and repair the settings.

**Why not the others:**

- **Caddy** is the closest choice, and its shorter settings are easier to read. It would work as well.
- **A Node server** puts a complete runtime in the image only to send files.

## Consequences

Positive:

- The app does not depend on one hosting company.
- Vercel runs this image for the live link (ADR 0001). If the link fails, the image also runs on a laptop.

Negative:

- The headers are written only in `vercel.json` (ADR 0001). The image build makes the nginx rules from it with
  `scripts/nginx-headers.mjs`, so a `source` there must also be a valid regular expression for nginx.
- We must update the nginx image when it gets security fixes.
- The mock API needs HTTPS or `localhost` (ADR 0012). The container does not work through a network IP
  address over HTTP.
