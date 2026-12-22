# Production strategy

What must be done before this app serves real users, for each hosting option. The demo is a
different, smaller setup: see ADRs 0001, 0009 and 0012. Nothing on this page is built.

## Recommendation

Static files on a CDN, with a real API on the same origin at `/api/payments`. Vercel is the quickest
route. Choose the container if the company already runs a container platform, or needs control of the
network and the region.

## Checklist for every option

**Data and access**

- [ ] Replace MSW with the real API. The build has no `VITE_USE_MOCKS`, and `mockServiceWorker.js` is not
      in `dist/`. Today Vite copies it from `public/` into every build.
- [ ] Route `/api` to the backend on the same origin, so the app needs no CORS setup.
- [ ] Add sign-in. The API checks what each user may see. The browser is not a security boundary.
- [ ] Agree the API contract. The mock returns 404 for a search with no match. Ask for 200 with an empty
      list, and keep 404 for a payment that does not exist.

**Security**

- [ ] Send the headers in the `frontend-security` skill, and test the CSP against the built app.
- [ ] HTTPS only, with HSTS.
- [ ] No secret in a `VITE_` value. Vite puts them in the bundle.
- [ ] `npm audit --audit-level=high --omit=dev` is clean, or each finding has a note.

**Delivery**

- [ ] CI runs `npm run check` and the build on each change. A failure blocks the merge.
- [ ] Each change gets a preview. Production is a promotion of a build that was tested.
- [ ] Cache `assets/*` for one year as `immutable`, because the names have a hash. Send `no-cache` for
      `index.html`, so users get a new release at once.
- [ ] The browser checks also run in Firefox and WebKit.
- [ ] Rollback is written down and tested.

**Operation**

- [ ] The logger has a production sink, with the release id on each event (`docs/observability.md`).
- [ ] An uptime check opens the page from outside every few minutes. A page that is down sends no events.
- [ ] Security and legal approve Sentry, or the logger sends to an approved tool.
- [ ] Alerts exist for the 5xx rate, slow responses and new render errors. Each has an owner.
- [ ] Accessibility (WCAG 2.2 AA) is checked in a real browser at 375 px and 1280 px.

## How the options differ

| Item           | Vercel                         | Netlify                    | Docker + nginx                         | GitHub Pages              |
| -------------- | ------------------------------ | -------------------------- | -------------------------------------- | ------------------------- |
| Headers        | `vercel.json`                  | `public/_headers`          | `nginx.conf`                           | not possible              |
| `/api` routing | rewrite in `vercel.json`       | rewrite in `_redirects`    | `proxy_pass` in `nginx.conf`           | not possible; needs CORS  |
| HTTPS          | included                       | included                   | the load balancer or ingress           | included                  |
| CDN            | included                       | included                   | add one in front                       | included                  |
| Previews       | each push                      | each pull request          | build them in CI                       | none                      |
| Rollback       | promote the earlier deployment | publish the earlier deploy | run the earlier image tag              | deploy the earlier commit |
| You operate    | nothing                        | nothing                    | image updates, scaling, health checks  | nothing                   |
| Fit            | good                           | good                       | good, if a container platform exists   | not for payments data     |

## Extra checklist for each option

### Vercel

- [ ] A paid team plan that allows commercial use. Check the current price and limits.
- [ ] Previews are private. Production access is limited to the people who need it.
- [ ] Security and legal approve the vendor, its regions and its logs.

### Netlify

- [ ] The same three items as Vercel, checked against Netlify's plans.
- [ ] The `/api` rewrite in `_redirects` comes before the SPA fallback.

### Docker + nginx

- [ ] CI builds the image once, tags it with the git SHA, and scans it. The same image goes to each
      environment.
- [ ] nginx does not run as root. Base images have pinned versions and a schedule for updates.
- [ ] A health check, at least two instances, and resource limits.

### GitHub Pages

Not suitable. It sends no custom headers, so there is no CSP header and no protection against framing.
