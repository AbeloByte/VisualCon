import { defineConfig } from "vitest/config";

// Unit and component tests. End-to-end tests live in e2e/ and run with Playwright.
export default defineConfig({
  resolve: { tsconfigPaths: true }, // "@/..." imports, same as the app
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
