FROM node:24.24.0-alpine3.25 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN VITE_USE_MOCKS=true npm run build
RUN node scripts/nginx-headers.mjs > headers.conf

FROM nginxinc/nginx-unprivileged:1.30.6-alpine-slim
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/headers.conf /etc/nginx/conf.d/headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
