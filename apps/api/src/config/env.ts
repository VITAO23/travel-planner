import { z } from 'zod';
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  APP_URL: z
    .string()
    .url()
    .default('http://localhost:5173')
    .transform((value) => new URL(value).origin),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(1025),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().default('Travel Planner <noreply@travel.local>'),
});
export const env = schema.parse(process.env);
if (
  env.NODE_ENV === 'production' &&
  (!env.APP_URL.startsWith('https://') || !env.SMTP_HOST || env.JWT_SECRET.includes('replace-this'))
)
  throw new Error('Configure HTTPS, SMTP e um JWT_SECRET seguro antes de iniciar em produção.');
