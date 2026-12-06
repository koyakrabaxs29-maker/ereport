// e-Report DPUPR Kabupaten Karimun
// File: backend/src/config/database.config.ts

import { PrismaClient } from '@prisma/client';

export const prismaOultra29 = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});
