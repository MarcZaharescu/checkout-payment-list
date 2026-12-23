import { defineConfig } from "@playwright/test";

const PORT = 4300;
// Set it to run the same tests against a server that already runs.
const externalUrl = process.env.E2E_BASE_URL;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  outputDir: ".verify/results",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: ".verify/report", open: "never" }],
  ],
  use: {
    baseURL: externalUrl ?? `http://localhost:${PORT}`,
    screenshot: { mode: "on", fullPage: true },
    trace: "retain-on-failure",
  },
  projects: [
    { name: "phone-375", use: { viewport: { width: 375, height: 812 } } },
    { name: "desktop-1280", use: { viewport: { width: 1280, height: 800 } } },
  ],
  // The built app, because that is what is deployed, with the headers of vercel.json.
  webServer: externalUrl
    ? undefined
    : {
        command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        // An empty DSN wins over a local .env file, so a test run never sends anything to Sentry.
        env: { VITE_USE_MOCKS: "true", VITE_SENTRY_DSN: "" },
        reuseExistingServer: false,
        timeout: 120_000,
      },
});
