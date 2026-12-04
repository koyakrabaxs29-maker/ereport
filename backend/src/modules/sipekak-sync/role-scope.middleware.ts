// File: backend/src/middlewares/role-scope.middleware.ts
// Identifier Modul : Oultra29
// Tujuan           : Middleware otorisasi peran (RBAC) & filter ruang lingkup paket berjenjang

import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Prisma, PrismaClient } from '@prisma/client';
import { PeranPengguna } from '@prisma/client';

export interface PenggunaTersertifikasiOultra29 {
  userId: string;
  nip: string;
  peranKode: PeranPengguna;
  bidangId: string | null;
}

export interface KonteksAksesPaketOultra29 {
  pengguna: PenggunaTersertifikasiOultra29;
  filterPaketWhere: Prisma.PaketPekerjaanWhereInput;
  bolehKelolaImporSipkak: boolean;
  bolehTetapkanPpk: boolean;
  bolehTetapkanPptk: boolean;
  bolehTetapkanPengawas: boolean;
  bolehTulisLaporan: boolean;
}

declare module 'fastify' {
  interface FastifyRequest {
    oultra29User?: PenggunaTersertifikasiOultra29;
    oultra29Access?: KonteksAksesPaketOultra29;
  }
}

/**
 * Membangun filter Prisma `where` wajib berdasarkan peran berjenjang
 * agar PPK, PPTK, dan Pengawas Lapangan tidak pernah melihat paket di luar tugasnya.
 */
export function bangunFilterPaketBerjenjang(
  pengguna: PenggunaTersertifikasiOultra29,
): Prisma.PaketPekerjaanWhereInput {
  switch (pengguna.peranKode) {
    case PeranPengguna.PA:
      // PA memantau seluruh bidang dan paket di DPUPR Kabupaten Karimun
      return {};

    case PeranPengguna.KPA:
      // KPA memantau paket yang di bawah kewenangannya / bidangnya
      return pengguna.bidangId
        ? {
            OR: [{ kpaUserId: pengguna.userId }, { bidangId: pengguna.bidangId }],
          }
        : { kpaUserId: pengguna.userId };

    case PeranPengguna.PPK:
      // PPK hanya dapat melihat paket yang menjadi wewenangnya
      return { ppkUserId: pengguna.userId };

    case PeranPengguna.PPTK:
      // PPTK hanya dapat melihat paket yang menjadi wewenangnya
      return { pptkUserId: pengguna.userId };

    case PeranPengguna.PENGAWAS_LAPANGAN:
      // Pembantu PPTK / Pengawas Lapangan hanya melihat paket tempat ia ditugaskan aktif
      return {
        penugasanPengawas: {
          some: {
            pengawasUserId: pengguna.userId,
            statusAktif: true,
          },
        },
      };

    default:
      return { id: '00000000-0000-0000-0000-000000000000' };
  }
}

function susunHakAksiPeran(peranKode: PeranPengguna) {
  return {
    bolehKelolaImporSipkak: peranKode === PeranPengguna.KPA,
    bolehTetapkanPpk: peranKode === PeranPengguna.KPA,
    bolehTetapkanPptk: peranKode === PeranPengguna.PPK,
    bolehTetapkanPengawas: peranKode === PeranPengguna.PPTK,
    bolehTulisLaporan:
      peranKode === PeranPengguna.PPTK || peranKode === PeranPengguna.PENGAWAS_LAPANGAN,
  };
}

/**
 * Mencatat upaya akses ditolak secara privat ke `log_audit_akses`
 * tanpa membocorkan struktur internal atau detail database ke klien.
 */
async function catatPenolakanAksesAman(
  prisma: PrismaClient,
  request: FastifyRequest,
  pengguna: PenggunaTersertifikasiOultra29,
  targetRef?: string,
): Promise<void> {
  try {
    await prisma.logAuditAkses.create({
      data: {
        userId: pengguna.userId,
        peranKode: pengguna.peranKode,
        aksi: 'AKSES_DITOLAK_ROLE_SCOPE',
        entitasTipe: 'PAKET_PEKERJAAN',
        entitasRefId: targetRef ?? null,
        ipAddress: request.ip ?? null,
      },
    });
  } catch {
    // Kegagalan pencatatan log audit tidak boleh mengekspos detail teknis ke respons klien
  }
}

/**
 * Factory middleware Fastify untuk memvalidasi peran yang diizinkan
 * dan menyuntikkan filter ruang lingkup paket (`request.oultra29Access`).
 */
export function buatMiddlewareRoleScopeOultra29(
  prisma: PrismaClient,
  opsi: {
    peranDiizinkan?: PeranPengguna[];
    wajibCekPaketParamId?: boolean;
  } = {},
) {
  return async function roleScopeMiddleware(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const pengguna = request.oultra29User;
    if (!pengguna) {
      return reply.status(401).send({
        status: 'error',
        pesan: 'Sesi autentikasi tidak valid atau telah berakhir.',
      });
    }

    if (
      opsi.peranDiizinkan &&
      opsi.peranDiizinkan.length > 0 &&
      !opsi.peranDiizinkan.includes(pengguna.peranKode)
    ) {
      await catatPenolakanAksesAman(prisma, request, pengguna);
      return reply.status(403).send({
        status: 'error',
        pesan: 'Anda tidak memiliki hak akses untuk tindakan ini.',
      });
    }

    const filterPaketWhere = bangunFilterPaketBerjenjang(pengguna);
    const hakAksi = susunHakAksiPeran(pengguna.peranKode);

    request.oultra29Access = {
      pengguna,
      filterPaketWhere,
      ...hakAksi,
    };

    // Jika rute mengakses paket spesifik (`:paketId`), verifikasi kepemilikan paket
    if (opsi.wajibCekPaketParamId) {
      const params = request.params as { paketId?: string } | undefined;
      const paketId = params?.paketId?.trim();

      if (!paketId) {
        return reply.status(400).send({
          status: 'error',
          pesan: 'Parameter identitas paket tidak valid.',
        });
      }

      const paketTerizinkan = await prisma.paketPekerjaan.findFirst({
        where: {
          AND: [{ id: paketId }, filterPaketWhere],
        },
        select: {
          id: true,
          bidangId: true,
          kpaUserId: true,
          ppkUserId: true,
          pptkUserId: true,
        },
      });

      if (!paketTerizinkan) {
        await catatPenolakanAksesAman(prisma, request, pengguna, paketId);
        return reply.status(403).send({
          status: 'error',
          pesan: 'Paket pekerjaan tidak ditemukan atau berada di luar wewenang Anda.',
        });
      }
    }
  };
}

/**
 * Helper validasi penugasan berjenjang:
 * - KPA menetapkan PPK
 * - PPK menetapkan PPTK pada paket miliknya
 * - PPTK menetapkan Pembantu PPTK / Pengawas Lapangan pada paket miliknya
 */
export function validasiAturanPenugasanBerjenjang(params: {
  pelaku: PenggunaTersertifikasiOultra29;
  targetJenjang: 'PPK' | 'PPTK' | 'PENGAWAS_LAPANGAN';
  paket: {
    kpaUserId: string | null;
    ppkUserId: string | null;
    pptkUserId: string | null;
  };
}): boolean {
  const { pelaku, targetJenjang, paket } = params;

  if (targetJenjang === 'PPK') {
    return (
      pelaku.peranKode === PeranPengguna.KPA &&
      (paket.kpaUserId === null || paket.kpaUserId === pelaku.userId)
    );
  }

  if (targetJenjang === 'PPTK') {
    return (
      pelaku.peranKode === PeranPengguna.PPK && paket.ppkUserId === pelaku.userId
    );
  }

  if (targetJenjang === 'PENGAWAS_LAPANGAN') {
    return (
      pelaku.peranKode === PeranPengguna.PPTK &&
      paket.pptkUserId === pelaku.userId
    );
  }

  return false;
}