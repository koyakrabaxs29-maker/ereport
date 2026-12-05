// File: backend/src/modules/sipekak-integration/sipekak-import.routes.ts | Developer ID: Oultra29

import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export async function sipekakImportRoutesOultra29(
  fastify: FastifyInstance,
): Promise<void> {
  const balasDinonaktifkan = async (_req: FastifyRequest, reply: FastifyReply) => {
    return reply.code(410).send({
      ok: false,
      terkirim: false,
      status: 'SINKRONISASI_SIPKAK_DIPUTUS',
      message:
        'Endpoint impor paket SIPeKaK telah dinonaktifkan (Oultra29); kelola data paket langsung di e-Report.',
    });
  };

  fastify.post('/api/v1/sipekak/impor-paket', balasDinonaktifkan);
  fastify.patch('/api/v1/sipekak/paket/:paketId/jenjang', balasDinonaktifkan);
}