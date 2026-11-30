import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 4178);
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2,
  timeout: 30_000,
  reporter: [["list"]],
  use: { baseURL, trace: "off" },
  webServer: {
    // Serves the static export in ./out (run `pnpm build` first).
    command: `node scripts/serve.mjs --port ${PORT}`,
    url: `${baseURL}/en/`,
    reuseExistingServer: true,
    timeout: 20_000,
  },
  projects: [
    { name: "unit", testMatch: /unit\/.*\.spec\.ts/ },
    { name: "desktop", testMatch: /e2e\/.*\.spec\.ts/, testIgnore: /fallback/, use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } } },
    { name: "mobile", testMatch: /e2e\/(core|layout|site)\.spec\.ts/, use: { ...devices["Pixel 7"] } },
    {
      name: "no-webgl",
      testMatch: /e2e\/fallback\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], launchOptions: { args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] } },
    },
    { name: "shots", testMatch: /screenshots(-v2)?\.spec\.ts/ },
  ],
});
