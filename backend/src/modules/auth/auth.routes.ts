import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { AuthServiceOultra29 } from './auth.service';
import { AuthControllerOultra29 } from './auth.controller';

export async function authRoutesOultra29(
  fastify: FastifyInstance,
  options?: { prisma?: PrismaClient },
): Promise<void> {
  const prismaInstance =
    options?.prisma ??
    (fastify as FastifyInstance & { prisma?: PrismaClient }).prisma ??
    new PrismaClient();

  const service = new AuthServiceOultra29(prismaInstance);
  const controller = new AuthControllerOultra29(service);

  fastify.post('/api/v1/auth/login', controller.login);
  fastify.post('/api/v1/auth/mfa/verify', controller.verifyMfa);
  fastify.post('/api/v1/auth/refresh', controller.refresh);
}