// e-Report DPUPR Kabupaten Karimun
// File: backend/src/config/redis.config.ts
import Redis from 'ioredis';
import { envOultra29 } from './env.config';

export const redisOultra29 = new Redis(envOultra29.REDIS_URL, {
  maxRetriesPerRequest: 2,
  lazyConnect: true,
});

redisOultra29.on('error', () => {
  // Redis Handle Connection
});
