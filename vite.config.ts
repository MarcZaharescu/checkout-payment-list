import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vercel from "./vercel.json";

// The rule for all paths. Preview sends it too, so the CSP is tested before a deploy.
const siteHeaders = Object.fromEntries(
  vercel.headers
    .filter(({ source }) => source === "/(.*)")
    .flatMap(({ headers }) => headers.map(({ key, value }) => [key, value])),
);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    "import.meta.env.VITE_RELEASE": JSON.stringify(
      process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
    ),
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: [".vm-provider.internal", "hrcdn.net"],
  },
  preview: { headers: siteHeaders },
});
