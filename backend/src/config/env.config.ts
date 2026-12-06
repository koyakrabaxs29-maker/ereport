// e-Report DPUPR Kabupaten Karimun
// File: backend/src/config/env.config.ts
import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().min(1).default('127.0.0.1'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL wajib diisi'),
  REDIS_URL: z.string().default('redis://127.0.0.1:6379'),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_MFA_CHALLENGE_SECRET: z.string().min(32).optional(),
  OULTRA29_PASSWORD_PEPPER: z.string().min(16),
  OULTRA29_CHAIN_SECRET_KEY: z.string().min(32),
});

export const envOultra29 = EnvSchema.parse(process.env);
