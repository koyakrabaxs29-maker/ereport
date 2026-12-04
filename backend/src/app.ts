import { rabRoutesOultra29 } from './modules/rab/rab.routes';
// File: backend/src/app.ts | Developer ID: Oultra29
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { envOultra29 } from './config/env.config';
import { prismaOultra29 } from './config/database.config';
import { pasangErrorHandlerOultra29 } from './middlewares/error-handler.middleware';

export async function bangunAplikasiOultra29() {
  const app = Fastify({
    logger: {
      level: envOultra29.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  await app.register(helmet);
  await app.register(cors, {
    origin: true,
    credentials: true,
  });
  await app.register(rateLimit, {
    max: 300,
    timeWindow: '1 minute',
  });

  app.setErrorHandler(pasangErrorHandlerOultra29);

  app.get('/health', async () => {
    await prismaOultra29.$queryRaw`SELECT 1`;
    return {
      status: 'OK',
      aplikasi: 'e-Report DPUPR Kabupaten Karimun',
      developerId: 'Oultra29',
      timestamp: new Date().toISOString(),
    };
  });

  return app;
}

