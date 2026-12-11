import { defineConfig, devices } from "@playwright/test";

// E2E against the production build. `npm run build` first; reuses a server already on :3000.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false, // tests share one demo state file
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: { command: "npm run start", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120_000 },
});
