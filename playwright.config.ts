import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT_E2E ?? 4193);
const ADRESSE = `http://localhost:${PORT}/boussole/`;

// Tests muets : Chromium lancé avec --mute-audio (WebKit n'a pas d'équivalent).
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: ADRESSE, trace: 'retain-on-failure' },
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: ADRESSE,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--mute-audio'] } }, testIgnore: /iphone/ },
    { name: 'iphone', use: { ...devices['iPhone 13'] }, testMatch: /iphone/ },
  ],
});
