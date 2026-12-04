// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Middleware Isolasi Bidang & RBAC (Kompatibel Guard)
// ============================================================================

import { FastifyReply, FastifyRequest } from 'fastify';
import { PeranPengguna, KodeBidang } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { JwtUserPayload } from '../types/fastify';

export interface ResolvedBidangContext {
  userId: string;
  nip: string | null;
  peranKode: PeranPengguna;
  bidangId: string | null;
  kodeBidang: KodeBidang | null;
}

/**
 * Mengekstrak dan menormalkan konteks pengguna & bidang dari payload JWT
 * (mendukung format oultra29-auth.guard.ts maupun auth.routes.ts).
 */
export async function resolveUserBidangContext(
  payload: JwtUserPayload
): Promise<ResolvedBidangContext> {
  const userId = payload.id ?? payload.sub;
  const peranKode = (payload.peranKode ?? payload.role) as PeranPengguna;
  const kodeBidang = (payload.kodeBidang ?? payload.bidangKode ?? null) as KodeBidang | null;
  let bidangId = payload.bidangId ?? null;

  // Jika token berasal dari oultra29-auth.guard.ts (hanya membawa bidangKode),
  // ambil bidangId dari database agar filter relasi Prisma selalu akurat.
  if (!bidangId && kodeBidang) {
    const bidang = await prisma.bidangUnit.findUnique({
      where: { kodeBidang },
      select: { id: true },
    });
    bidangId = bidang?.id ?? null;
  }

  return {
    userId,
    nip: payload.nip ?? null,
    peranKode,
    bidangId,
    kodeBidang,
  };
}

/**
 * Verifikasi Token JWT, status aktif pengguna, dan lengkapi konteks bidang pada request.user
 */
export async function verifyAuth(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();

    const ctx = await resolveUserBidangContext(request.user);
    if (!ctx.userId) {
      return reply.code(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Identitas pengguna pada token tidak valid.',
      });
    }

    const dbUser = await prisma.penggunaEreport.findUnique({
      where: { id: ctx.userId },
      select: {
        id: true,
        nip: true,
        isActive: true,
        bidangId: true,
        peranKode: true,
        bidang: { select: { kodeBidang: true } },
      },
    });

    if (!dbUser || !dbUser.isActive) {
      return reply.code(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Akun tidak ditemukan atau telah dinonaktifkan.',
      });
    }

    // Sinkronkan properti request.user agar seluruh route handler memiliki data lengkap
    request.user = {
      ...request.user,
      sub: dbUser.id,
      id: dbUser.id,
      nip: dbUser.nip,
      role: dbUser.peranKode,
      peranKode: dbUser.peranKode,
      bidangId: dbUser.bidangId,
      bidangKode: dbUser.bidang?.kodeBidang ?? null,
      kodeBidang: dbUser.bidang?.kodeBidang ?? null,
      developerId: 'Oultra29',
    };
  } catch {
    return reply.code(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Sesi tidak valid atau telah berakhir.',
    });
  }
}

/**
 * Batasi akses endpoint berdasarkan Peran (PA, KPA, PPK, PPTK, PENGAWAS_LAPANGAN)
 */
export function requireRoles(allowedRoles: PeranPengguna[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = request.user.id ?? request.user.sub;
    const peranKode = (request.user.peranKode ?? request.user.role) as PeranPengguna;

    if (!allowedRoles.includes(peranKode)) {
      await prisma.logAuditAkses.create({
        data: {
          userId,
          peranKode,
          aksi: 'AKSES_DITOLAK_PERAN',
          entitasTipe: 'ROUTE_GUARD',
          entitasRefId: request.url,
          ipAddress: request.ip,
        },
      });

      return reply.code(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: `Peran ${peranKode} tidak memiliki izin untuk mengakses fitur ini.`,
      });
    }
  };
}

/**
 * Helper: Menghasilkan filter Prisma `where` agar query otomatis terisolasi per bidang.
 * - PA dapat melihat semua bidang atau memfilter bidang tertentu.
 * - KPA, PPK, PPTK, dan PENGAWAS_LAPANGAN wajib terkunci pada bidangId miliknya sendiri.
 */
export function buildBidangScopeFilter(
  user: JwtUserPayload,
  requestedBidangId?: string,
  requestedKodeBidang?: KodeBidang
) {
  const peranKode = (user.peranKode ?? user.role) as PeranPengguna;
  const userBidangId = user.bidangId ?? null;
  const userKodeBidang = (user.kodeBidang ?? user.bidangKode ?? null) as KodeBidang | null;

  // PA (Kepala Dinas) memiliki visibilitas lintas bidang
  if (peranKode === 'PA') {
    if (requestedBidangId) {
      return { bidangId: requestedBidangId };
    }
    if (requestedKodeBidang) {
      return { bidang: { kodeBidang: requestedKodeBidang } };
    }
    return {};
  }

  // Pengguna non-PA wajib terikat pada satu bidang
  if (!userBidangId) {
    throw new Error('AKUN_TANPA_BIDANG: Pengguna non-PA wajib terikat pada satu bidang.');
  }

  // Tolak jika pengguna mencoba meminta data bidang lain lewat parameter bidangId atau kodeBidang
  if (requestedBidangId && requestedBidangId !== userBidangId) {
    throw new Error('FORBIDDEN_CROSS_BIDANG: Dilarang mengakses data bidang lain.');
  }

  if (requestedKodeBidang && userKodeBidang && requestedKodeBidang !== userKodeBidang) {
    throw new Error('FORBIDDEN_CROSS_BIDANG: Dilarang mengakses data bidang lain.');
  }

  return { bidangId: userBidangId };
}