import 'dotenv/config';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    pool: 'threads',
    maxWorkers: 1,
    include: ['apps/**/*.integration.test.ts'],
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'integration-secret-with-at-least-32-characters',
      APP_URL: 'http://localhost:5173',
    },
  },
});
