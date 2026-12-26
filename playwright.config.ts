import { defineConfig } from "@playwright/test";
const apiPort = Number(process.env.E2E_API_PORT ?? 4107);
const webPort = Number(process.env.E2E_WEB_PORT ?? 3107);
const apiUrl = "http://127.0.0.1:" + apiPort;
const webUrl = "http://127.0.0.1:" + webPort;
export default defineConfig({
  testDir: "./e2e",
  timeout: 60000,
  workers: 1,
  use: { baseURL: webUrl, channel: "chrome", headless: true },
  webServer: process.env.E2E_EXTERNAL_SERVERS ? undefined : [
    { command: "npm run dev -w @quickbite/api", env: { PORT: String(apiPort) }, url: apiUrl + "/healthz", reuseExistingServer: false, timeout: 60000 },
    { command: "npm run dev -w @quickbite/web -- --port " + webPort, env: { API_URL: apiUrl }, url: webUrl, reuseExistingServer: false, timeout: 120000 }
  ]
});
