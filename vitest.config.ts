import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import viteConfig from "./vite.config";

export default defineConfig({
  plugins: [react()],
  resolve: viteConfig.resolve,
  test: {
    reporters: ["junit", "verbose"],
    environment: "./src/test-utils/jsdom-with-node-abort.ts",
    globals: true,
    setupFiles: "src/test-utils/setup.ts",
    exclude: [...configDefaults.exclude, "e2e/**"],
    outputFile: {
      junit: "./junit.xml",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
    },
  },
});
