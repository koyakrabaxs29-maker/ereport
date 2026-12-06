// e-Report DPUPR Kabupaten Karimun
// File: backend/src/middlewares/error-handler.middleware.ts
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export function pasangErrorHandlerOultra29(
  error: FastifyError,
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      sukses: false,
      pesan: 'Validasi data permintaan tidak sesuai.',
      detail: error.issues.map((i) => ({ field: i.path.join('.'), pesan: i.message })),
    });
  }

  const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
  const pesanAman =
    statusCode >= 500
      ? 'Terjadi kesalahan internal pada server e-Report.'
      : error.message || 'Permintaan tidak dapat diproses.';

  return reply.status(statusCode).send({
    sukses: false,
    pesan: pesanAman,
  });
}
