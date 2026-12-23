// End-to-end tests. Run `npm run build` first, then `npm test`.
// Uses the installed Google Chrome, its own data folder, and a mock AI provider.
// Python and Java tests run when PYTHON_BIN / JAVAC_BIN / JAVA_BIN (or the tools on PATH) are found.
import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT || 3100);

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/global-setup.ts",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: "chrome",
    viewport: { width: 1360, height: 850 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx next start -H 127.0.0.1 -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      TECHDSA_DATA_DIR: ".data-test",
      APP_SECRET: "e2e-only-secret",
      AI_MOCK: "1",
      ALLOW_LOCAL_RUNNER: "1",
      MONGODB_URI: "",
      JUDGE0_URL: "",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
