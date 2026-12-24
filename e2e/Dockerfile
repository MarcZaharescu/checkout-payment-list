# The same version as @playwright/test in e2e/package.json. Update both together.
FROM mcr.microsoft.com/playwright:v1.66.1-noble
WORKDIR /app/e2e
COPY e2e/package.json e2e/package-lock.json ./
RUN npm ci
COPY src/constants ../src/constants
COPY e2e ./
CMD ["npm", "test"]
