const { defineConfig, devices } = require('@playwright/test');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Endpoint security blocks ~/Library/Application Support/Firefox, and Firefox
// before 153.6 hangs headless when it cannot read profiles.ini there.
const firefoxHome = path.join(os.tmpdir(), 'playwright-firefox-home');
fs.mkdirSync(firefoxHome, { recursive: true });
const firefoxEnv = { ...process.env, CFFIXED_USER_HOME: firefoxHome };

// While the display sleeps, macOS keeps every window buffer WebKit draws, until
// it runs out and the window server crashes. Keep the display on until we exit.
if (process.platform === 'darwin') {
  spawn('caffeinate', ['-du', '-w', String(process.pid)], { stdio: 'ignore' }).unref();
}

// `test/` holds the DOM-free node:test units; `tests/` holds these browser
// tests, which are what actually cover the drawing tools.
// Playwright can only drive service workers in chromium.
const chromiumOnly = '**/offline.spec.js';

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  workers: process.env.CI ? undefined : 3,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4181',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: chromiumOnly, use: { ...devices['Desktop Firefox'], launchOptions: { env: firefoxEnv } } },
    { name: 'webkit', testIgnore: chromiumOnly, use: { ...devices['Desktop Safari'] } }
  ],
  webServer: [
    { command: 'node tests/support/static-server.js', port: 4181, reuseExistingServer: !process.env.CI }
  ]
});
