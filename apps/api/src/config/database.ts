import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from './env.js';

function runtimeConnectionString(connectionString: string) {
  const url = new URL(connectionString);
  const schema = url.searchParams.get('schema');
  if (schema && /^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) {
    url.searchParams.set('options', `-c search_path=${schema}`);
    url.searchParams.delete('schema');
  }
  return url.toString();
}
export const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: runtimeConnectionString(env.DATABASE_URL),
    max: 5,
    connectionTimeoutMillis: 5000,
  }),
});
