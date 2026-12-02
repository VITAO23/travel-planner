import { defineConfig } from 'tsup';
export default defineConfig({
  entry: ['src/app.ts', 'src/server.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  sourcemap: true,
  clean: true,
  noExternal: ['@travel/shared'],
  external: ['@prisma/client', '@prisma/adapter-pg', 'zod'],
});
