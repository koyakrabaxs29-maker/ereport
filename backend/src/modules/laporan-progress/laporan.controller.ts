// ============================================================================
// File         : backend/src/modules/laporan-progress/laporan.controller.ts
// Aplikasi     : e-Report DPUPR Kabupaten Karimun
// Developer ID : Oultra29
// Tujuan       : Controller penyimpanan laporan progres, pembentukan rantai
//                Oultra29ChainId, dan sinkronisasi otomatis ke SIPeKaK
// ============================================================================

import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  JenisLaporan,
  Prisma,
  StatusVerifikasi,
  type PrismaClient,
} from '@prisma/client';
import { z } from 'zod';
import { buatNodeRantaiKuatOultra29 } from '../../security/oultra29-chain-id.strong';
import {
  kirimKemajuanKeSipkakOtomatis,
  susunEventIdOultra29,
  type PayloadProgresKeSipkak,
} from '../sipekak-sync/sipekak-progress-push.service';

/**
 * Sanitasi teks masukan pengguna untuk mencegah XSS dan karakter kontrol berbahaya.
 */
function sanitasiTeksAmanOultra29(teks: string): string {
  return teks
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

const skemaParamPaket = z.object({
  paketId: z.string().uuid('Identitas paket pekerjaan tidak valid.'),
});

const skemaBuatLaporanOultra29 = z
  .object({
    jenisLaporan: z.nativeEnum(JenisLaporan),
    tanggalLaporan: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal wajib YYYY-MM-DD.'),
    periodeKe: z.number().int().min(1).max(365).nullable().optional(),
    realisasiBobotPersen: z.number().min(0).max(100).nullable().optional(),
    deviasiBobotPersen: z.number().min(-100).max(100).nullable().optional(),
    jumlahTenagaKerja: z.number().int().min(0).max(5000).nullable().optional(),
    uraianPekerjaan: z
      .string()
      .min(5, 'Uraian pekerjaan minimal 5 karakter.')
      .max(4000, 'Uraian pekerjaan maksimal 4000 karakter.')
      .transform(sanitasiTeksAmanOultra29),
    kendalaLapangan: z
      .string()
      .max(3000)
      .transform(sanitasiTeksAmanOultra29)
      .nullable()
      .optional(),
    rencanaTindakLanjut: z
      .string()
      .max(2000)
      .transform(sanitasiTeksAmanOultra29)
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      (data.jenisLaporan === JenisLaporan.MINGGUAN_BOBOT ||
        data.jenisLaporan === JenisLaporan.BULANAN) &&
      (data.realisasiBobotPersen === null || data.realisasiBobotPersen === undefined)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['realisasiBobotPersen'],
        message: 'Realisasi bobot (%) wajib diisi untuk laporan mingguan bobot dan bulanan.',
      });
    }

    if (
      data.jenisLaporan === JenisLaporan.MINGGUAN_NAKER &&
      (data.jumlahTenagaKerja === null || data.jumlahTenagaKerja === undefined)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['jumlahTenagaKerja'],
        message: 'Jumlah tenaga kerja wajib diisi untuk laporan mingguan naker.',
      });
    }
  });

export function buatLaporanControllerOultra29(prisma: PrismaClient) {
  /**
   * POST /api/v1/paket/:paketId/laporan
   * Mengasumsikan middleware `authGuard` dan `roleScopeMiddleware({ wajibCekPaketParamId: true })`
   * sudah berjalan sebelum handler ini.
   */
  async function simpanLaporanDanSinkronSipkak(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    const akses = request.oultra29Access;
    if (!akses || !akses.bolehTulisLaporan) {
      return reply.status(403).send({
        status: 'error',
        pesan: 'Peran Anda tidak diizinkan menginput laporan lapangan.',
      });
    }

    const hasilParam = skemaParamPaket.safeParse(request.params);
    if (!hasilParam.success) {
      return reply.status(400).send({
        status: 'error',
        pesan: 'Parameter paket tidak valid.',
      });
    }

    const hasilBody = skemaBuatLaporanOultra29.safeParse(request.body);
    if (!hasilBody.success) {
      return reply.status(400).send({
        status: 'error',
        pesan: 'Data laporan tidak memenuhi validasi.',
        detailValidasi: hasilBody.error.issues.map((i) => ({
          field: i.path.join('.'),
          pesan: i.message,
        })),
      });
    }

    const { paketId } = hasilParam.data;
    const input = hasilBody.data;

    try {
      const hasilTransaksi = await prisma.$transaction(async (tx) => {
        const paket = await tx.paketPekerjaan.findFirst({
          where: {
            AND: [{ id: paketId }, akses.filterPaketWhere],
          },
          include: {
            bidang: { select: { kodeBidang: true } },
          },
        });

        if (!paket) {
          throw new Error('PAKET_TIDAK_BERWENANG');
        }

        // Ambil hash terakhir dari rantai paket untuk menjaga rantai tak terputus
        const laporanTerakhir = await tx.laporanProgress.findFirst({
          where: { paketId: paket.id },
          orderBy: { createdAt: 'desc' },
          select: { chainHash: true },
        });

        const prevChainHash = laporanTerakhir?.chainHash ?? paket.chainHash;

        const payloadRingkasRantai = [
          input.jenisLaporan,
          input.tanggalLaporan,
          input.realisasiBobotPersen ?? 'NA',
          input.jumlahTenagaKerja ?? 'NA',
        ].join(':');

        const nodeRantai = buatNodeRantaiKuatOultra29({
          entitasTipe: 'LAPORAN_PROGRESS',
          paketRef: paket.id,
          prevChainHash,
          payloadRingkas: payloadRingkasRantai,
        });

        const laporanBaru = await tx.laporanProgress.create({
          data: {
            paketId: paket.id,
            jenisLaporan: input.jenisLaporan,
            tanggalLaporan: new Date(`${input.tanggalLaporan}T00:00:00.000Z`),
            periodeKe: input.periodeKe ?? null,
            realisasiBobotPersen:
              input.realisasiBobotPersen !== null && input.realisasiBobotPersen !== undefined
                ? new Prisma.Decimal(input.realisasiBobotPersen.toFixed(2))
                : null,
            deviasiBobotPersen:
              input.deviasiBobotPersen !== null && input.deviasiBobotPersen !== undefined
                ? new Prisma.Decimal(input.deviasiBobotPersen.toFixed(2))
                : null,
            jumlahTenagaKerja: input.jumlahTenagaKerja ?? null,
            uraianPekerjaan: input.uraianPekerjaan,
            kendalaLapangan: input.kendalaLapangan ?? null,
            rencanaTindakLanjut: input.rencanaTindakLanjut ?? null,
            statusVerifikasi: StatusVerifikasi.TERKIRIM,
            pelaporUserId: akses.pengguna.userId,
            publicChainId: nodeRantai.publicChainId,
            prevChainHash: nodeRantai.prevChainHash,
            chainHash: nodeRantai.chainHash,
          },
        });

        await tx.logAuditAkses.create({
          data: {
            userId: akses.pengguna.userId,
            peranKode: akses.pengguna.peranKode,
            aksi: `BUAT_LAPORAN_${input.jenisLaporan}`,
            entitasTipe: 'LAPORAN_PROGRESS',
            entitasRefId: laporanBaru.publicChainId,
            chainHashTerkait: laporanBaru.chainHash,
            ipAddress: request.ip ?? null,
          },
        });

        return { paket, laporanBaru };
      });

      // Susun payload dan kirim otomatis ke halaman progres Web App SIPeKaK
      const payloadSipkak: PayloadProgresKeSipkak = {
        eventType: 'EREPOrt_PROGRESS_UPSERT',
        eventId: susunEventIdOultra29(),
        idempotencyKey: hasilTransaksi.laporanBaru.publicChainId,
        timestamp: new Date().toISOString(),
        sourceSystem: 'e-Report-DPUPR-Karimun',
        developerId: 'Oultra29',
        paket: {
          sipkakPaketId: hasilTransaksi.paket.sipkakPaketId,
          kodePaket: hasilTransaksi.paket.kodePaket,
          bidangKode: hasilTransaksi.paket.bidang.kodeBidang,
          tahunAnggaran: hasilTransaksi.paket.tahunAnggaran,
          triwulanTarget: hasilTransaksi.paket.triwulanTarget,
        },
        progres: {
          sumberEntitas: 'LAPORAN_PROGRESS',
          jenisLaporan: hasilTransaksi.laporanBaru.jenisLaporan,
          tanggalLaporan: input.tanggalLaporan,
          periodeKe: hasilTransaksi.laporanBaru.periodeKe,
          realisasiBobotPersen:
            hasilTransaksi.laporanBaru.realisasiBobotPersen !== null
              ? Number(hasilTransaksi.laporanBaru.realisasiBobotPersen)
              : null,
          deviasiBobotPersen:
            hasilTransaksi.laporanBaru.deviasiBobotPersen !== null
              ? Number(hasilTransaksi.laporanBaru.deviasiBobotPersen)
              : null,
          jumlahTenagaKerja: hasilTransaksi.laporanBaru.jumlahTenagaKerja,
          uraianPekerjaan: hasilTransaksi.laporanBaru.uraianPekerjaan,
          kendalaLapangan: hasilTransaksi.laporanBaru.kendalaLapangan,
          rencanaTindakLanjut: hasilTransaksi.laporanBaru.rencanaTindakLanjut,
          statusVerifikasi: hasilTransaksi.laporanBaru.statusVerifikasi,
          pelapor: {
            nip: akses.pengguna.nip,
            peranKode: akses.pengguna.peranKode,
          },
        },
        chainIntegrity: {
          publicChainId: hasilTransaksi.laporanBaru.publicChainId,
          prevChainHash: hasilTransaksi.laporanBaru.prevChainHash,
          chainHash: hasilTransaksi.laporanBaru.chainHash,
        },
      };

      const hasilSinkron = await kirimKemajuanKeSipkakOtomatis(payloadSipkak);

      return reply.status(201).send({
        status: 'sukses',
        pesan: 'Laporan progres berhasil disimpan dengan rantai ID terenkripsi.',
        data: {
          id: hasilTransaksi.laporanBaru.id,
          publicChainId: hasilTransaksi.laporanBaru.publicChainId,
          jenisLaporan: hasilTransaksi.laporanBaru.jenisLaporan,
          tanggalLaporan: input.tanggalLaporan,
          statusVerifikasi: hasilTransaksi.laporanBaru.statusVerifikasi,
        },
        sinkronSipkak: {
          terkirimLangsung: hasilSinkron.berhasil,
          keterangan: hasilSinkron.pesanAman,
        },
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'PAKET_TIDAK_BERWENANG') {
        return reply.status(403).send({
          status: 'error',
          pesan: 'Paket pekerjaan berada di luar wewenang Anda.',
        });
      }

      // Log error detail hanya di server privat (Pino), jangan ekspos ke klien
      request.log.error({ err, module: 'Oultra29-LaporanController' }, 'Gagal menyimpan laporan');
      return reply.status(500).send({
        status: 'error',
        pesan: 'Terjadi kendala saat memproses laporan. Silakan coba beberapa saat lagi.',
      });
    }
  }

  return {
    simpanLaporanDanSinkronSipkak,
  };
}