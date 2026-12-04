// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Routes REST API RAB Kontrak/SPK
// ============================================================================

import { FastifyInstance } from 'fastify';
import { prisma } from '../../lib/prisma';
import { RabKontrakServiceOultra29 } from './rab.service';
import { RabKontrakControllerOultra29 } from './rab.controller';

export async function rabRoutesOultra29(app: FastifyInstance) {
  const service = new RabKontrakServiceOultra29(prisma);
  const controller = new RabKontrakControllerOultra29(service);

  const authHook = async (request: any, reply: any) => {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({
        success: false,
        message: 'Sesi otentikasi tidak valid atau telah berakhir.',
        developerId: 'Oultra29',
      });
    }
  };

  app.get('/api/v1/rab/paket/:paketId', { preHandler: [authHook] }, (req, rep) =>
    controller.getRabPaket(req as any, rep),
  );

  app.post('/api/v1/rab/paket/:paketId', { preHandler: [authHook] }, (req, rep) =>
    controller.postSimpanRabPaket(req as any, rep),
  );
}
