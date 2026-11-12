import { defineConfig } from "@playwright/test";

const PORT = 3100;

// End-to-end smoke tests against a production build (`pnpm test:e2e` builds first).
// Uses the installed Chrome, so no extra browser download is needed.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}/fig/browser`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
