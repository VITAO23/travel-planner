import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    pool: 'threads',
    maxWorkers: 2,
    include: ['apps/**/*.test.{ts,tsx}', 'packages/**/*.test.ts'],
    exclude: ['**/*.integration.test.ts'],
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-secret-with-at-least-32-characters',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/travel_test',
      DIRECT_URL: 'postgresql://postgres:postgres@localhost:5432/travel_test',
      APP_URL: 'http://localhost:5173',
    },
  },
});
