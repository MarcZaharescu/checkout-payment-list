import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vercel from "./vercel.json";

// The rule for all paths. Preview sends it too, so the CSP is tested before a deploy.
const siteHeaders = Object.fromEntries(
  vercel.headers
    .filter(({ source }) => source === "/(.*)")
    .flatMap(({ headers }) => headers.map(({ key, value }) => [key, value])),
);

const src = (folder: string) =>
  fileURLToPath(new URL(`./src/${folder}`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Not "@types": TypeScript reserves that name.
      "@app-types": src("types"),
      "@common": src("common"),
      "@constants": src("constants"),
      "@features": src("features"),
      "@mocks": src("mocks"),
      "@observability": src("observability"),
      "@test-utils": src("test-utils"),
    },
  },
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
