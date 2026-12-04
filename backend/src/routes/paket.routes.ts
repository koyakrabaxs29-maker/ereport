// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Input Pekerjaan Manual & Penugasan (KPA -> PPK & PPTK -> Pengawas)
// ============================================================================

import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import crypto from 'node:crypto';
import { KodeBidang, StatusPaket } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  verifyAuth,
  requireRoles,
  buildBidangScopeFilter,
} from '../middlewares/bidangGuard';

const DEVELOPER_ID = 'Oultra29';

const createPaketManualSchema = z.object({
  kodePaket: z.string().min(3, 'Kode pekerjaan minimal 3 karakter').max(64).trim(),
  namaPaket: z.string().min(5, 'Judul pekerjaan minimal 5 karakter').max(255).trim(),
  lokasiPekerjaan: z.string().max(255).trim().optional(),
  tahunAnggaran: z.coerce.number().int().min(2024).max(2035).default(2026),
  triwulanTarget: z.coerce.number().int().min(1).max(4).optional(),
  nilaiKontrak: z.coerce.number().nonnegative().default(0),
  ppkUserId: z.string().uuid('ID PPK tidak valid'),
  pptkUserId: z.string().uuid('ID PPTK tidak valid'),
});

const assignPengawasSchema = z.object({
  pengawasUserId: z.string().uuid('ID Pengawas pekerjaan tidak valid'),
});

function generateSha256(payload: string): string {
  return crypto
    .createHash('sha256')
    .update(`${DEVELOPER_ID}|${payload}|${new Date().toISOString()}`)
    .digest('hex');
}

export const paketRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.addHook('onRequest', verifyAuth);

  // --------------------------------------------------------------------------
  // 1. GET /api/paket - Daftar Pekerjaan Terisolasi Per Bidang & Peran
  // --------------------------------------------------------------------------
  fastify.get('/', async (request, reply) => {
    const user = request.user;
    const query = request.query as { kodeBidang?: string; bidangId?: string };

    let scopeFilter: Record<string, unknown> = {};
    try {
      const reqKode =
        query.kodeBidang && query.kodeBidang !== 'SEMUA'
          ? (query.kodeBidang.toUpperCase() as KodeBidang)
          : undefined;
      scopeFilter = buildBidangScopeFilter(user, query.bidangId, reqKode);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Akses bidang ditolak.';
      return reply.status(403).send({ success: false, message: msg });
    }

    const peranKode = user.peranKode ?? user.role;
    const userId = user.id ?? user.sub;

    // Isolasi paket sesuai peran masing-masing:
    // - PPK hanya melihat paket yang ditugaskan kepadanya
    // - PPTK hanya melihat paket yang ditugaskan kepadanya
    // - PENGAWAS_LAPANGAN hanya melihat paket yang ditugaskan PPK/PPTK kepadanya
    // - KPA melihat semua paket di bidangnya; PA melihat ringkasan makro lintas bidang
    let roleFilter: Record<string, unknown> = {};
    if (peranKode === 'PPK') {
      roleFilter = { ppkUserId: userId };
    } else if (peranKode === 'PPTK') {
      roleFilter = { pptkUserId: userId };
    } else if (peranKode === 'PENGAWAS_LAPANGAN') {
      roleFilter = {
        penugasanPengawas: {
          some: {
            pengawasUserId: userId,
            statusAktif: true,
          },
        },
      };
    }

    const daftarPaket = await prisma.paketPekerjaan.findMany({
      where: {
        ...scopeFilter,
        ...roleFilter,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        bidang: { select: { id: true, kodeBidang: true, namaBidang: true } },
        kpaUser: { select: { id: true, nip: true, namaLengkap: true } },
        ppkUser: { select: { id: true, nip: true, namaLengkap: true } },
        pptkUser: { select: { id: true, nip: true, namaLengkap: true } },
        penugasanPengawas: {
          where: { statusAktif: true },
          include: {
            pengawasUser: { select: { id: true, nip: true, namaLengkap: true } },
          },
        },
      },
    });

    return reply.send({
      success: true,
      developerId: DEVELOPER_ID,
      data: daftarPaket.map((p) => {
        const pengawasAktif = p.penugasanPengawas[0]?.pengawasUser ?? null;
        return {
          ...p,
          kodeBidang: p.bidang.kodeBidang,
          namaBidang: p.bidang.namaBidang,
          ppk: p.ppkUser,
          pptk: p.pptkUser,
          pengawas: pengawasAktif,
        };
      }),
    });
  });

  // --------------------------------------------------------------------------
  // 2. POST /api/paket/manual - Tahap 1: KPA Input Pekerjaan + Pilih PPK & PPTK
  // --------------------------------------------------------------------------
  fastify.post(
    '/manual',
    { preHandler: [requireRoles(['KPA'])] },
    async (request, reply) => {
      const user = request.user;
      const kpaUserId = user.id ?? user.sub;
      const bidangId = user.bidangId;

      if (!bidangId) {
        return reply.status(403).send({
          success: false,
          message: 'Akun KPA tidak terikat pada bidang teknis manapun.',
        });
      }

      const parsed = createPaketManualSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: 'Data input pekerjaan manual tidak valid.',
          errors: parsed.error.flatten().fieldErrors,
        });
      }

      const {
        kodePaket,
        namaPaket,
        lokasiPekerjaan,
        tahunAnggaran,
        triwulanTarget,
        nilaiKontrak,
        ppkUserId,
        pptkUserId,
      } = parsed.data;

      const duplikat = await prisma.paketPekerjaan.findUnique({
        where: { kodePaket },
      });
      if (duplikat) {
        return reply.status(409).send({
          success: false,
          message: `Kode pekerjaan '${kodePaket}' sudah terdaftar.`,
        });
      }

      const targetPpk = await prisma.penggunaEreport.findUnique({
        where: { id: ppkUserId },
      });
      if (
        !targetPpk ||
        !targetPpk.isActive ||
        targetPpk.bidangId !== bidangId ||
        targetPpk.peranKode !== 'PPK'
      ) {
        return reply.status(400).send({
          success: false,
          message: 'PPK yang dipilih tidak valid, nonaktif, atau berasal dari bidang lain.',
        });
      }

      const targetPptk = await prisma.penggunaEreport.findUnique({
        where: { id: pptkUserId },
      });
      if (
        !targetPptk ||
        !targetPptk.isActive ||
        targetPptk.bidangId !== bidangId ||
        targetPptk.peranKode !== 'PPTK'
      ) {
        return reply.status(400).send({
          success: false,
          message: 'PPTK yang dipilih tidak valid, nonaktif, atau berasal dari bidang lain.',
        });
      }

      const manualRefId = `MANUAL-${user.kodeBidang ?? 'DPUPR'}-${kodePaket}`;
      const genesisHash = generateSha256(`GENESIS|${bidangId}|${kodePaket}`);
      const chainHash = generateSha256(
        `${genesisHash}|${namaPaket}|PPK:${ppkUserId}|PPTK:${pptkUserId}`,
      );
      const publicChainId = `OULTRA29-${user.kodeBidang ?? 'PKT'}-${chainHash.slice(0, 12).toUpperCase()}`;

      const paketBaru = await prisma.paketPekerjaan.create({
        data: {
          sipkakPaketId: manualRefId,
          kodePaket,
          namaPaket,
          lokasiPekerjaan: lokasiPekerjaan ?? null,
          nilaiKontrak,
          tahunAnggaran,
          triwulanTarget: triwulanTarget ?? null,
          bidangId,
          kpaUserId,
          ppkUserId: targetPpk.id,
          pptkUserId: targetPptk.id,
          statusPaket: StatusPaket.DITUGASKAN_PPTK,
          publicChainId,
          prevChainHash: genesisHash,
          chainHash,
        },
        include: {
          bidang: true,
          ppkUser: { select: { id: true, nip: true, namaLengkap: true } },
          pptkUser: { select: { id: true, nip: true, namaLengkap: true } },
        },
      });

      return reply.status(201).send({
        success: true,
        developerId: DEVELOPER_ID,
        message: `Pekerjaan "${paketBaru.namaPaket}" berhasil didaftarkan KPA dan ditugaskan ke PPK & PPTK.`,
        data: {
          ...paketBaru,
          ppk: paketBaru.ppkUser,
          pptk: paketBaru.pptkUser,
        },
      });
    },
  );

  // --------------------------------------------------------------------------
  // 3. PATCH /api/paket/:id/assign-pengawas - Tahap 2: PPK & PPTK Pilih Pengawas
  // --------------------------------------------------------------------------
  fastify.patch(
    '/:id/assign-pengawas',
    { preHandler: [requireRoles(['PPK', 'PPTK'])] },
    async (request, reply) => {
      const user = request.user;
      const actorId = user.id ?? user.sub;
      const peranKode = user.peranKode ?? user.role;
      const { id } = request.params as { id: string };

      const parsed = assignPengawasSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: 'Pembantu PPTK / Pengawas lapangan wajib dipilih.',
          errors: parsed.error.flatten().fieldErrors,
        });
      }

      const paket = await prisma.paketPekerjaan.findUnique({
        where: { id },
      });

      if (!paket) {
        return reply.status(404).send({
          success: false,
          message: 'Judul pekerjaan tidak ditemukan.',
        });
      }

      if (paket.bidangId !== user.bidangId) {
        return reply.status(403).send({
          success: false,
          message: 'Akses ditolak: Pekerjaan ini milik bidang teknis lain.',
        });
      }

      // Pastikan PPK atau PPTK yang mengajukan memang pejabat yang ditugaskan KPA pada paket ini
      const adalahPpkPaket = peranKode === 'PPK' && paket.ppkUserId === actorId;
      const adalahPptkPaket = peranKode === 'PPTK' && paket.pptkUserId === actorId;

      if (!adalahPpkPaket && !adalahPptkPaket) {
        return reply.status(403).send({
          success: false,
          message: `Anda bukan ${peranKode} yang ditunjuk untuk judul pekerjaan ini.`,
        });
      }

      const targetPengawas = await prisma.penggunaEreport.findUnique({
        where: { id: parsed.data.pengawasUserId },
      });

      if (
        !targetPengawas ||
        !targetPengawas.isActive ||
        targetPengawas.bidangId !== user.bidangId ||
        targetPengawas.peranKode !== 'PENGAWAS_LAPANGAN'
      ) {
        return reply.status(400).send({
          success: false,
          message: 'Pembantu PPTK / Pengawas lapangan tidak valid, nonaktif, atau berasal dari bidang lain.',
        });
      }

      const nextChainHash = generateSha256(
        `${paket.chainHash}|ASSIGN_PENGAWAS_BY_${peranKode}:${actorId}|${targetPengawas.id}`,
      );

      const paketUpdated = await prisma.$transaction(async (tx) => {
        await tx.penugasanPengawas.updateMany({
          where: { paketId: paket.id, statusAktif: true },
          data: { statusAktif: false, aktifSelesai: new Date() },
        });

        await tx.penugasanPengawas.upsert({
          where: {
            paketId_pengawasUserId: {
              paketId: paket.id,
              pengawasUserId: targetPengawas.id,
            },
          },
          update: {
            ditugaskanOlehPptkId: actorId,
            statusAktif: true,
            aktifMulai: new Date(),
            aktifSelesai: null,
          },
          create: {
            paketId: paket.id,
            pengawasUserId: targetPengawas.id,
            ditugaskanOlehPptkId: actorId,
            statusAktif: true,
          },
        });

        return tx.paketPekerjaan.update({
          where: { id: paket.id },
          data: {
            statusPaket: StatusPaket.AKTIF_LAPANGAN,
            prevChainHash: paket.chainHash,
            chainHash: nextChainHash,
          },
          include: {
            bidang: true,
            ppkUser: { select: { id: true, nip: true, namaLengkap: true } },
            pptkUser: { select: { id: true, nip: true, namaLengkap: true } },
            penugasanPengawas: {
              where: { statusAktif: true },
              include: {
                pengawasUser: { select: { id: true, nip: true, namaLengkap: true } },
              },
            },
          },
        });
      });

      return reply.send({
        success: true,
        developerId: DEVELOPER_ID,
        message: `Pembantu PPTK / Pengawas Lapangan (${targetPengawas.namaLengkap}) berhasil ditetapkan oleh ${peranKode} untuk pekerjaan "${paketUpdated.namaPaket}".`,
        data: {
          ...paketUpdated,
          ppk: paketUpdated.ppkUser,
          pptk: paketUpdated.pptkUser,
          pengawas: paketUpdated.penugasanPengawas[0]?.pengawasUser ?? null,
        },
      });
    },
  );

  // --------------------------------------------------------------------------
  // 4. PATCH /api/paket/:id/kendali-ppk - PPK Ubah Pekerjaan & Ganti Pembantu PPTK
  // --------------------------------------------------------------------------
  fastify.patch(
    '/:id/kendali-ppk',
    { preHandler: [requireRoles(['PPK'])] },
    async (request, reply) => {
      const user = request.user;
      const actorId = user.id ?? user.sub;
      const { id } = request.params as { id: string };

      const schemaKendali = z.object({
        namaPaket: z.string().min(5, 'Nama pekerjaan minimal 5 karakter').max(255).trim(),
        lokasiPekerjaan: z.string().max(255).trim().optional().nullable(),
        nilaiKontrak: z.coerce.number().nonnegative().optional(),
        pengawasUserId: z.string().uuid('ID Pembantu PPTK / Pengawas tidak valid'),
      });

      const parsed = schemaKendali.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          message: 'Data perubahan pekerjaan atau Pembantu PPTK tidak valid.',
          errors: parsed.error.flatten().fieldErrors,
        });
      }

      const paket = await prisma.paketPekerjaan.findUnique({
        where: { id },
      });

      if (!paket) {
        return reply.status(404).send({
          success: false,
          message: 'Paket pekerjaan tidak ditemukan.',
        });
      }

      if (paket.bidangId !== user.bidangId || paket.ppkUserId !== actorId) {
        return reply.status(403).send({
          success: false,
          message: 'Akses ditolak: Anda bukan PPK yang ditugaskan untuk paket pekerjaan ini.',
        });
      }

      const targetPengawas = await prisma.penggunaEreport.findUnique({
        where: { id: parsed.data.pengawasUserId },
      });

      if (
        !targetPengawas ||
        !targetPengawas.isActive ||
        targetPengawas.bidangId !== user.bidangId ||
        targetPengawas.peranKode !== 'PENGAWAS_LAPANGAN'
      ) {
        return reply.status(400).send({
          success: false,
          message: 'Pembantu PPTK / Pengawas Lapangan tidak valid, nonaktif, atau dari bidang lain.',
        });
      }

      const nextChainHash = generateSha256(
        `${paket.chainHash}|PPK_UPDATE_JOB_AND_PENGAWAS:${actorId}|${parsed.data.namaPaket}|${targetPengawas.id}`,
      );

      const paketUpdated = await prisma.$transaction(async (tx) => {
        await tx.penugasanPengawas.updateMany({
          where: { paketId: paket.id, statusAktif: true },
          data: { statusAktif: false, aktifSelesai: new Date() },
        });

        await tx.penugasanPengawas.upsert({
          where: {
            paketId_pengawasUserId: {
              paketId: paket.id,
              pengawasUserId: targetPengawas.id,
            },
          },
          update: {
            ditugaskanOlehPptkId: actorId,
            statusAktif: true,
            aktifMulai: new Date(),
            aktifSelesai: null,
          },
          create: {
            paketId: paket.id,
            pengawasUserId: targetPengawas.id,
            ditugaskanOlehPptkId: actorId,
            statusAktif: true,
          },
        });

        return tx.paketPekerjaan.update({
          where: { id: paket.id },
          data: {
            namaPaket: parsed.data.namaPaket,
            lokasiPekerjaan: parsed.data.lokasiPekerjaan ?? paket.lokasiPekerjaan,
            ...(typeof parsed.data.nilaiKontrak === 'number'
              ? { nilaiKontrak: parsed.data.nilaiKontrak }
              : {}),
            statusPaket: StatusPaket.AKTIF_LAPANGAN,
            prevChainHash: paket.chainHash,
            chainHash: nextChainHash,
          },
          include: {
            bidang: true,
            ppkUser: { select: { id: true, nip: true, namaLengkap: true } },
            pptkUser: { select: { id: true, nip: true, namaLengkap: true } },
            penugasanPengawas: {
              where: { statusAktif: true },
              include: {
                pengawasUser: { select: { id: true, nip: true, namaLengkap: true } },
              },
            },
          },
        });
      });

      return reply.send({
        success: true,
        developerId: DEVELOPER_ID,
        message: `Pekerjaan & Pembantu PPTK (${targetPengawas.namaLengkap}) berhasil diperbarui oleh PPK.`,
        data: {
          ...paketUpdated,
          ppk: paketUpdated.ppkUser,
          pptk: paketUpdated.pptkUser,
          pengawas: paketUpdated.penugasanPengawas[0]?.pengawasUser ?? null,
        },
      });
    },
  );
};
