// Developer ID: Oultra29 — laporan.routes.ts (e-Report DPUPR Kabupaten Karimun)
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';
import {
  LaporanServiceOultra29,
  type StatusVerifikasiPrisma,
} from './laporan.service';
import { LaporanControllerOultra29 } from './laporan.controller';
import { buatGuardJwtDanRbacOultra29 } from '../../security/oultra29-auth.guard';

type KodeBidangValid = 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
const KODE_BIDANG_SET = new Set<KodeBidangValid>(['BM', 'BK', 'CK', 'SDA', 'TR']);

function resolveKodeBidangEfektif(
  request: FastifyRequest,
  queryBidang?: string,
): KodeBidangValid | undefined {
  const userObj = (request as FastifyRequest & { user?: Record<string, unknown> }).user ?? {};
  const roleUpper = String(userObj.role ?? userObj.peran ?? '').toUpperCase();
  const userBidangRaw = String(userObj.kodeBidang ?? userObj.bidangKode ?? '').toUpperCase();
  const queryBidangRaw = String(queryBidang ?? '').trim().toUpperCase();

  if (queryBidangRaw && KODE_BIDANG_SET.has(queryBidangRaw as KodeBidangValid)) {
    return queryBidangRaw as KodeBidangValid;
  }

  if (
    !['PA', 'KPA', 'ADMIN', 'SUPERADMIN'].includes(roleUpper) &&
    KODE_BIDANG_SET.has(userBidangRaw as KodeBidangValid)
  ) {
    return userBidangRaw as KodeBidangValid;
  }

  return undefined;
}

export async function laporanRoutesOultra29(
  fastify: FastifyInstance,
  options?: { prisma?: PrismaClient },
): Promise<void> {
  const prismaInstance =
    options?.prisma ??
    (fastify as FastifyInstance & { prisma?: PrismaClient }).prisma ??
    new PrismaClient();

  const service = new LaporanServiceOultra29(prismaInstance);
  const controller = new LaporanControllerOultra29(service);

  // GET /api/v1/paket — daftar paket pekerjaan beserta UUID & kodePaket untuk frontend Vue 3
  fastify.get<{
    Querystring: { kodeBidang?: string };
  }>(
    '/api/v1/paket',
    {
      preHandler: buatGuardJwtDanRbacOultra29({
        peranDiizinkan: ['PA', 'KPA', 'PPK', 'PPTK', 'PENGAWAS', 'KONSULTAN_PENGAWAS', 'DIREKTUR_KONSULTAN_PENGAWAS', 'PENYEDIA_JASA'],
        wajibCocokBidang: false,
        developerId: 'Oultra29',
      }),
    },
    async (request, reply: FastifyReply) => {
      try {
        const kodeBidang = resolveKodeBidangEfektif(request, request.query?.kodeBidang);
        const paketList = await service.daftarPaketPekerjaan(kodeBidang);
        return reply.code(200).send({
          success: true,
          message: 'Daftar paket pekerjaan berhasil dimuat.',
          data: paketList,
          developerId: 'Oultra29',
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Gagal memuat daftar paket pekerjaan.';
        return reply.code(500).send({
          success: false,
          message,
          developerId: 'Oultra29',
        });
      }
    },
  );

  // GET /api/v1/laporan — daftar laporan progress beserta relasi dokumentasi & chain hash
  fastify.get<{
    Querystring: {
      paketId?: string;
      kodeBidang?: string;
      statusVerifikasi?: StatusVerifikasiPrisma;
    };
  }>(
    '/api/v1/laporan',
    {
      preHandler: buatGuardJwtDanRbacOultra29({
        peranDiizinkan: ['PA', 'KPA', 'PPK', 'PPTK', 'PENGAWAS', 'KONSULTAN_PENGAWAS', 'DIREKTUR_KONSULTAN_PENGAWAS', 'PENYEDIA_JASA'],
        wajibCocokBidang: false,
        developerId: 'Oultra29',
      }),
    },
    async (request, reply: FastifyReply) => {
      try {
        const kodeBidang = resolveKodeBidangEfektif(request, request.query?.kodeBidang);
        const laporanList = await service.daftarLaporan({
          paketId: request.query?.paketId,
          kodeBidang,
          statusVerifikasi: request.query?.statusVerifikasi,
        });
        return reply.code(200).send({
          success: true,
          message: 'Daftar laporan beserta dokumentasi berhasil dimuat.',
          data: laporanList,
          developerId: 'Oultra29',
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Gagal memuat daftar laporan.';
        return reply.code(500).send({
          success: false,
          message,
          developerId: 'Oultra29',
        });
      }
    },
  );

  fastify.post(
    '/api/v1/laporan',
    {
      preHandler: buatGuardJwtDanRbacOultra29({
        peranDiizinkan: ['PA', 'KPA', 'PPK', 'PPTK', 'PENGAWAS', 'KONSULTAN_PENGAWAS', 'DIREKTUR_KONSULTAN_PENGAWAS', 'PENYEDIA_JASA'],
        wajibCocokBidang: true,
        developerId: 'Oultra29',
      }),
    },
    controller.submitLaporan,
  );

  fastify.get(
    '/api/v1/laporan/paket/:paketId',
    {
      preHandler: buatGuardJwtDanRbacOultra29({
        peranDiizinkan: ['PA', 'KPA', 'PPK', 'PPTK', 'PENGAWAS', 'KONSULTAN_PENGAWAS', 'DIREKTUR_KONSULTAN_PENGAWAS', 'PENYEDIA_JASA'],
        wajibCocokBidang: true,
        developerId: 'Oultra29',
      }),
    },
    controller.listByPaket,
  );

  fastify.patch(
    '/api/v1/laporan/:laporanId/verifikasi',
    {
      preHandler: buatGuardJwtDanRbacOultra29({
        peranDiizinkan: ['PA', 'KPA', 'PPK', 'PPTK', 'KONSULTAN_PENGAWAS', 'DIREKTUR_KONSULTAN_PENGAWAS'],
        wajibCocokBidang: true,
        developerId: 'Oultra29',
      }),
    },
    controller.verifikasiBerjenjang,
  );
}