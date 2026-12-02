import { app } from './app.js';
import { env } from './config/env.js';
import { db } from './config/database.js';
const server = app.listen(env.PORT, () =>
  console.info(`Travel Planner API: http://localhost:${env.PORT}/api`),
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () =>
    server.close(() => {
      void db.$disconnect().then(() => process.exit(0));
    }),
  );
