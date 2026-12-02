import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { routes } from './routes/index.js';
import { csrf } from './middlewares/auth.js';
import { errorHandler } from './middlewares/errors.js';
import { limiter } from './middlewares/rate-limit.js';
import { openapi } from './config/openapi.js';
export const app = express();
app.disable('x-powered-by');
// Vercel supplies a trusted reverse proxy. Local server does not trust forwarded IPs.
if (process.env.VERCEL) app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin: env.APP_URL,
    credentials: true,
    allowedHeaders: ['Content-Type', 'X-Requested-With'],
  }),
);
app.use(express.json({ limit: '64kb' }));
app.use(cookieParser());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/openapi.json', (_req, res) => res.json(openapi));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use(
  '/api',
  (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  csrf,
  limiter('api:', 300, 60000),
  routes,
);
app.use((_req, res) => res.status(404).json({ message: 'Rota não encontrada.' }));
app.use(errorHandler);
export default app;
