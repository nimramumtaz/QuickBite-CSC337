import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  timeout: 60000,
  workers: 1,
  use: { baseURL: "http://127.0.0.1:3000", channel: "chrome", headless: true },
  webServer: [
    { command: "npm run dev -w @quickbite/api", url: "http://127.0.0.1:4000/healthz", reuseExistingServer: false, timeout: 60000 },
    { command: "npm run dev -w @quickbite/web", url: "http://127.0.0.1:3000", env: { API_URL: "http://127.0.0.1:4000" }, reuseExistingServer: false, timeout: 120000 }
  ]
});
