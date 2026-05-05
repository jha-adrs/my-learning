import { defineConfig } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dataDir = mkdtempSync(join(tmpdir(), 'ml-e2e-'));

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'pnpm -F @my-learning/server dev',
      port: 3000,
      env: {
        AUTH_PASSWORD: 'e2epass',
        SESSION_SECRET: 'a'.repeat(64),
        PUBLIC_HOST: 'localhost:5173',
        DATABASE_PATH: `${dataDir}/data.sqlite3`,
        BACKUP_DIR: `${dataDir}/backups`,
        PORT: '3000',
        NODE_ENV: 'development',
      },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: 'pnpm -F @my-learning/web dev',
      port: 5173,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
