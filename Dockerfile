FROM node:24.24.0-alpine3.25 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vercel passes no settings to a Docker build. This address is public: it is in the JavaScript of the page.
ARG VITE_SENTRY_DSN=https://7ebbad5791004abb79dda9acf9412252@o4512646215368704.ingest.de.sentry.io/4512646266290256
RUN VITE_USE_MOCKS=true npm run build
RUN node scripts/nginx-headers.mjs > headers.conf

FROM nginxinc/nginx-unprivileged:1.30.6-alpine-slim
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/headers.conf /etc/nginx/conf.d/headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
