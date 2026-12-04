// Developer ID: Oultra29 — oultra29-auth.guard.ts (e-Report DPUPR Kabupaten Karimun)
import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  verifikasiTokenSesiOultra29,
  type PayloadTokenOultra29,
} from './oultra29-auth.crypto';

export type PeranJenjangKanoni = 'PA' | 'KPA' | 'PPK' | 'PPTK' | 'PENGAWAS';

export interface OpsiGuardRbacOultra29 {
  peranDiizinkan?: ReadonlyArray<PeranJenjangKanoni | string>;
  levelMinimal?: PeranJenjangKanoni;
  wajibCocokBidang?: boolean;
  developerId?: 'Oultra29';
}

const BOBOT_JENJANG_OULTRA29: Record<PeranJenjangKanoni, number> = {
  PENGAWAS: 1,
  PPTK: 2,
  PPK: 3,
  KPA: 4,
  PA: 5,
};

export function normalisasiPeranOultra29(roleRaw?: string | null): PeranJenjangKanoni | null {
  const bersih = (roleRaw ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

  if (!bersih) return null;
  if (bersih === 'PA' || bersih === 'PENGGUNA_ANGGARAN') return 'PA';
  if (bersih === 'KPA' || bersih === 'KUASA_PENGGUNA_ANGGARAN') return 'KPA';
  if (bersih === 'PPK' || bersih === 'PEJABAT_PEMBUAT_KOMITMEN') return 'PPK';
  if (bersih === 'PPTK' || bersih === 'PEJABAT_PELAKSANA_TEKNIS_KEGIATAN') return 'PPTK';
  if (
    bersih === 'PENGAWAS' ||
    bersih === 'PENGAWAS_LAPANGAN' ||
    bersih === 'PEMBANTU_PPTK' ||
    bersih === 'PEMBANTU_PPTK_PENGAWAS_LAPANGAN' ||
    bersih === 'KONSULTAN_PENGAWAS' ||
    bersih === 'DIREKTUR_KONSULTAN_PENGAWAS'
  ) {
    return 'PENGAWAS';
  }

  return null;
}

function ekstrakBearerToken(request: FastifyRequest): string | null {
  const authHeader = request.headers.authorization;
  if (!authHeader) return null;
  const [scheme, token] = authHeader.trim().split(/\s+/);
  if (!scheme || !token || scheme.toLowerCase() !== 'bearer') {
    return null;
  }
  return token.trim();
}

function ekstrakBidangTargetRequest(request: FastifyRequest): string | null {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const body = (request.body ?? {}) as Record<string, unknown>;
  const headerBidang = request.headers['x-kode-bidang'];
  const raw =
    query.kodeBidang ??
    query.bidangKode ??
    body.kodeBidang ??
    body.bidangKode ??
    (Array.isArray(headerBidang) ? headerBidang[0] : headerBidang) ??
    null;

  if (typeof raw !== 'string' || !raw.trim()) {
    return null;
  }
  return raw.trim().toUpperCase();
}

export function buatGuardJwtDanRbacOultra29(opsi: OpsiGuardRbacOultra29 = {}) {
  return async function guardJwtDanRbacOultra29(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const token = ekstrakBearerToken(request);
    if (!token) {
      await reply.code(401).send({
        success: false,
        message: 'Token autentikasi Bearer wajib disertakan.',
        developerId: 'Oultra29',
      });
      return;
    }

    let payload: (PayloadTokenOultra29 & Record<string, unknown>) | null =
      verifikasiTokenSesiOultra29(token, 'ACCESS') as
        | (PayloadTokenOultra29 & Record<string, unknown>)
        | null;

    if (!payload) {
      try {
        const verified = await request.jwtVerify<Record<string, unknown>>();
        const sub = String(verified.sub ?? verified.id ?? '');
        const role = String(verified.role ?? verified.peranKode ?? '');
        if (sub && role) {
          payload = {
            ...verified,
            sub,
            id: sub,
            nip: (verified.nip as string | null) ?? null,
            role,
            peranKode: role,
            bidangKode:
              (verified.bidangKode as string | null) ??
              (verified.kodeBidang as string | null) ??
              null,
            kodeBidang:
              (verified.kodeBidang as string | null) ??
              (verified.bidangKode as string | null) ??
              null,
            tipe: 'ACCESS',
            jti: String(verified.jti ?? sub),
            iat: Number(verified.iat ?? Math.floor(Date.now() / 1000)),
            exp: Number(verified.exp ?? Math.floor(Date.now() / 1000) + 3600),
            developerId: 'Oultra29',
          };
        }
      } catch {
        payload = null;
      }
    }

    if (!payload) {
      await reply.code(401).send({
        success: false,
        message: 'Token akses tidak valid atau telah kedaluwarsa.',
        developerId: 'Oultra29',
      });
      return;
    }

    const peranKanoni = normalisasiPeranOultra29(payload.role);
    const peranRawUpper = payload.role.trim().toUpperCase();

    if (opsi.peranDiizinkan && opsi.peranDiizinkan.length > 0) {
      const daftarDiizinkan = new Set(
        opsi.peranDiizinkan.map((p) => p.trim().toUpperCase()),
      );
      const cocokLangsung = daftarDiizinkan.has(peranRawUpper);
      const cocokKanoni = peranKanoni ? daftarDiizinkan.has(peranKanoni) : false;
      const isPa = peranKanoni === 'PA';

      if (!cocokLangsung && !cocokKanoni && !isPa) {
        await reply.code(403).send({
          success: false,
          message: `Peran '${payload.role}' tidak memiliki hak akses pada endpoint ini.`,
          developerId: 'Oultra29',
        });
        return;
      }
    }

    if (opsi.levelMinimal) {
      const bobotMinimal = BOBOT_JENJANG_OULTRA29[opsi.levelMinimal];
      const bobotUser = peranKanoni ? BOBOT_JENJANG_OULTRA29[peranKanoni] : 0;
      if (bobotUser < bobotMinimal) {
        await reply.code(403).send({
          success: false,
          message: `Diperlukan jenjang minimal ${opsi.levelMinimal} untuk mengakses fitur ini.`,
          developerId: 'Oultra29',
        });
        return;
      }
    }

    if (opsi.wajibCocokBidang) {
      const bidangTarget = ekstrakBidangTargetRequest(request);
      const bidangUser = (payload.bidangKode ?? '').trim().toUpperCase();
      const lintasBidang = peranKanoni === 'PA' || peranKanoni === 'KPA';

      if (!lintasBidang && bidangTarget && bidangUser && bidangTarget !== bidangUser) {
        await reply.code(403).send({
          success: false,
          message: `Akses ditolak: paket berada pada bidang '${bidangTarget}', sedangkan akun Anda di bidang '${bidangUser}'.`,
          developerId: 'Oultra29',
        });
        return;
      }
    }

    (request as FastifyRequest & {
      user: PayloadTokenOultra29 & { peranKanoni: PeranJenjangKanoni | null };
    }).user = {
      ...payload,
      peranKanoni,
    };
  };
}
