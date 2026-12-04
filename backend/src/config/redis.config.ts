// File: backend/src/config/redis.config.ts | Developer ID: Oultra29
import Redis from 'ioredis';
import { envOultra29 } from './env.config';

export const redisOultra29 = new Redis(envOultra29.REDIS_URL, {
  maxRetriesPerRequest: 2,
  lazyConnect: true,
});

redisOultra29.on('error', () => {
  // Tangani koneksi Redis secara tenang saat pengembangan lokal tanpa Redis
});
