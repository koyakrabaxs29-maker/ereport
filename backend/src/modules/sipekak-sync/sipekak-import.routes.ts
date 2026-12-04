// File: backend/src/modules/sipekak-integration/sipekak-import.routes.ts | Developer ID: Oultra29
import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { SipEkakImportServiceOultra29 } from './sipekak-import.service';
import { SipEkakImportControllerOultra29 } from './sipekak-import.controller';

export async function sipekakImportRoutesOultra29(
  fastify: FastifyInstance,
  options?: { prisma?: PrismaClient },
): Promise<void> {
  const prismaInstance =
    options?.prisma ??
    (fastify as FastifyInstance & { prisma?: PrismaClient }).prisma ??
    new PrismaClient();

  const service = new SipEkakImportServiceOultra29(prismaInstance);
  const controller = new SipEkakImportControllerOultra29(service);

  fastify.post('/api/v1/sipekak/impor-paket', controller.imporPaket);
  fastify.patch('/api/v1/sipekak/paket/:paketId/jenjang', controller.tetapkanJenjang);
}