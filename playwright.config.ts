import { defineConfig } from "@playwright/test";

const PORT = 3001;

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the Chrome already installed on the machine / CI runner — no browser download.
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    // In CI the build step runs first, so only start the production server here.
    command: process.env.CI ? "npm run start" : "npm run dev",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
