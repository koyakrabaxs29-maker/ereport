import type { PrismaClient } from '@prisma/client';
import {
  hashRefreshTokenOultra29,
  terbitkanTokenSesiOultra29,
  verifikasiPasswordArgon2idOultra29,
  verifikasiTokenSesiOultra29,
  verifikasiTotpOultra29,
} from '../../security/oultra29-auth.crypto';
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/oultra29-chain-id.strong';

const refreshTokenFallbackStore = new Map<
  string,
  { userId: string; jti: string; expiresAt: Date; revoked: boolean }
>();

export interface HasilLoginTahapSatu {
  mfaRequired: boolean;
  preMfaToken?: string;
  accessToken?: string;
  refreshToken?: string;
  user: {
    id: string;
    nip: string | null;
    email: string;
    namaLengkap: string;
    role: string;
    bidangKode: string | null;
  };
  rantaiId: HasilRantaiIdOultra29;
  developerId: 'Oultra29';
}

export interface HasilSesiPenuhOultra29 {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
  user: {
    id: string;
    nip: string | null;
    email: string;
    namaLengkap: string;
    role: string;
    bidangKode: string | null;
  };
  rantaiId: HasilRantaiIdOultra29;
  developerId: 'Oultra29';
}

interface PenggunaTersimpan {
  id: string;
  nip: string | null;
  email: string;
  namaLengkap: string;
  role: string;
  bidangKode: string | null;
  passwordHash: string;
  mfaEnabled: boolean;
  mfaSecret: string | null;
  isActive: boolean;
}

export class AuthServiceOultra29 {
  constructor(private readonly prisma: PrismaClient) {}

  private normalisasiPengguna(raw: any): PenggunaTersimpan | null {
    if (!raw) return null;
    const role = String(raw.role ?? raw.peranKode ?? '');
    const bidangKode =
      raw.bidang?.kode ??
      raw.bidang?.kodeBidang ??
      raw.bidangKode ??
      null;
    const nip = raw.nip ? String(raw.nip) : null;
    const email = String(raw.email ?? (nip ? `${nip}@dpupr.karimunkab.go.id` : 'pengguna@dpupr.karimunkab.go.id'));
    const mfaSecret = raw.mfaSecret ?? raw.mfaSecretEnc ?? null;

    return {
      id: String(raw.id),
      nip,
      email,
      namaLengkap: String(raw.namaLengkap ?? 'Pengguna e-Report'),
      role,
      bidangKode: bidangKode ? String(bidangKode) : null,
      passwordHash: String(raw.passwordHash ?? raw.password ?? ''),
      mfaEnabled: Boolean(raw.mfaEnabled),
      mfaSecret: mfaSecret ? String(mfaSecret) : null,
      isActive: raw.isActive !== false,
    };
  }

  private async cariPenggunaByIdentifier(identifier: string): Promise<PenggunaTersimpan | null> {
    const db = this.prisma as unknown as Record<string, any>;
    const identBersih = identifier.trim();

    if (db.penggunaEreport?.findFirst) {
      const isEmailLogin = identBersih.includes('@');
      const record = await db.penggunaEreport.findFirst({
        where: isEmailLogin
          ? {
              email: identBersih.toLowerCase(),
              role: { in: ['PENYEDIA_JASA', 'KONSULTAN_PENGAWAS'] },
            }
          : {
              nip: identBersih,
              role: { notIn: ['PENYEDIA_JASA', 'KONSULTAN_PENGAWAS'] },
            },
        include: { bidang: true },
      });
      if (record) {
        return this.normalisasiPengguna(record);
      }
    }

    if (db.user?.findFirst) {
      const record = await db.user.findFirst({
        where: {
          OR: [{ email: identBersih.toLowerCase() }, { nip: identBersih }],
        },
        include: { bidang: true },
      });
      if (record) {
        return this.normalisasiPengguna(record);
      }
    }

    return null;
  }

  private async cariPenggunaById(userId: string): Promise<PenggunaTersimpan | null> {
    const db = this.prisma as unknown as Record<string, any>;

    if (db.penggunaEreport?.findUnique) {
      const record = await db.penggunaEreport.findUnique({
        where: { id: userId },
        include: { bidang: true },
      });
      if (record) {
        return this.normalisasiPengguna(record);
      }
    }

    if (db.user?.findUnique) {
      const record = await db.user.findUnique({
        where: { id: userId },
        include: { bidang: true },
      });
      if (record) {
        return this.normalisasiPengguna(record);
      }
    }

    return null;
  }

  private async simpanRefreshToken(params: {
    userId: string;
    jti: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    const db = this.prisma as unknown as Record<string, any>;
    if (db.refreshToken?.create) {
      await db.refreshToken.create({
        data: {
          userId: params.userId,
          jti: params.jti,
          tokenHash: params.tokenHash,
          expiresAt: params.expiresAt,
          revoked: false,
          developerId: 'Oultra29',
        },
      });
      return;
    }

    refreshTokenFallbackStore.set(params.tokenHash, {
      userId: params.userId,
      jti: params.jti,
      expiresAt: params.expiresAt,
      revoked: false,
    });
  }

  private async validasiDanCabutRefreshToken(
    tokenHash: string,
  ): Promise<{ userId: string } | null> {
    const db = this.prisma as unknown as Record<string, any>;
    if (db.refreshToken?.findUnique) {
      const record = await db.refreshToken.findUnique({
        where: { tokenHash },
      });
      if (!record || record.revoked || new Date(record.expiresAt) <= new Date()) {
        return null;
      }
      await db.refreshToken.update({
        where: { tokenHash },
        data: { revoked: true, revokedAt: new Date() },
      });
      return { userId: record.userId };
    }

    const fallback = refreshTokenFallbackStore.get(tokenHash);
    if (!fallback || fallback.revoked || fallback.expiresAt <= new Date()) {
      return null;
    }
    fallback.revoked = true;
    return { userId: fallback.userId };
  }

  private async terbitkanPasanganTokenUser(
    user: PenggunaTersimpan,
    scopeAudit: string,
  ): Promise<HasilSesiPenuhOultra29> {
    const bidangKode = user.bidangKode;

    const access = terbitkanTokenSesiOultra29(
      {
        sub: user.id,
        nip: user.nip,
        role: user.role,
        bidangKode,
        tipe: 'ACCESS',
      },
      15 * 60,
    );

    const refresh = terbitkanTokenSesiOultra29(
      {
        sub: user.id,
        nip: user.nip,
        role: user.role,
        bidangKode,
        tipe: 'REFRESH',
      },
      7 * 24 * 60 * 60,
    );

    await this.simpanRefreshToken({
      userId: user.id,
      jti: refresh.jti,
      tokenHash: hashRefreshTokenOultra29(refresh.token),
      expiresAt: refresh.expiresAt,
    });

    const rantaiId = buatNodeRantaiKuatOultra29({
      scopeKode: scopeAudit,
      entitasTipe: 'AUTH_SESSION',
      entityId: user.id,
      payloadRingkas: `USER:${user.id}|ROLE:${user.role}|JTI:${access.jti}`,
    });

    return {
      accessToken: access.token,
      refreshToken: refresh.token,
      accessTokenExpiresAt: access.expiresAt.toISOString(),
      refreshTokenExpiresAt: refresh.expiresAt.toISOString(),
      user: {
        id: user.id,
        nip: user.nip,
        email: user.email,
        namaLengkap: user.namaLengkap,
        role: user.role,
        bidangKode,
      },
      rantaiId,
      developerId: 'Oultra29',
    };
  }

  public async loginArgon2id(
    identifier: string,
    password: string,
  ): Promise<HasilLoginTahapSatu> {
    const user = await this.cariPenggunaByIdentifier(identifier);

    if (!user || !user.isActive) {
      throw new Error('Kredensial NIP/Email atau kata sandi tidak valid.');
    }

    const valid = await verifikasiPasswordArgon2idOultra29(
      user.passwordHash,
      password,
    );
    if (!valid) {
      throw new Error('Kredensial NIP/Email atau kata sandi tidak valid.');
    }

    const bidangKode = user.bidangKode;
    const mfaAktif = Boolean(user.mfaEnabled && user.mfaSecret);

    if (mfaAktif) {
      const preMfa = terbitkanTokenSesiOultra29(
        {
          sub: user.id,
          nip: user.nip,
          role: user.role,
          bidangKode,
          tipe: 'PRE_MFA',
        },
        5 * 60,
      );

      const rantaiId = buatNodeRantaiKuatOultra29({
        scopeKode: 'AUTH-PRE',
        entitasTipe: 'AUTH_PRE_MFA',
        entityId: user.id,
        payloadRingkas: `PRE-MFA:${user.id}|ROLE:${user.role}`,
      });

      return {
        mfaRequired: true,
        preMfaToken: preMfa.token,
        user: {
          id: user.id,
          nip: user.nip,
          email: user.email,
          namaLengkap: user.namaLengkap,
          role: user.role,
          bidangKode,
        },
        rantaiId,
        developerId: 'Oultra29',
      };
    }

    const sesiPenuh = await this.terbitkanPasanganTokenUser(user, 'AUTH-LGN');
    return {
      mfaRequired: false,
      accessToken: sesiPenuh.accessToken,
      refreshToken: sesiPenuh.refreshToken,
      user: sesiPenuh.user,
      rantaiId: sesiPenuh.rantaiId,
      developerId: 'Oultra29',
    };
  }

  public async verifikasiMfaTotp(
    preMfaToken: string,
    totpCode: string,
  ): Promise<HasilSesiPenuhOultra29> {
    const payload = verifikasiTokenSesiOultra29(preMfaToken, 'PRE_MFA');
    if (!payload) {
      throw new Error('Sesi pra-MFA tidak valid atau sudah kedaluwarsa. Silakan login ulang.');
    }

    const user = await this.cariPenggunaById(payload.sub);

    if (!user || !user.isActive || !user.mfaSecret) {
      throw new Error('Konfigurasi MFA akun tidak ditemukan atau akun nonaktif.');
    }

    const totpValid = verifikasiTotpOultra29(user.mfaSecret, totpCode, 1);
    if (!totpValid) {
      throw new Error('Kode autentikator 2FA/TOTP tidak valid.');
    }

    return this.terbitkanPasanganTokenUser(user, 'AUTH-MFA');
  }

  public async perbaruiAccessToken(
    refreshToken: string,
  ): Promise<HasilSesiPenuhOultra29> {
    const payload = verifikasiTokenSesiOultra29(refreshToken, 'REFRESH');
    if (!payload) {
      throw new Error('Refresh token tidak valid atau telah kedaluwarsa.');
    }

    const tokenHash = hashRefreshTokenOultra29(refreshToken);
    const validRecord = await this.validasiDanCabutRefreshToken(tokenHash);
    if (!validRecord || validRecord.userId !== payload.sub) {
      throw new Error('Refresh token sudah dicabut atau tidak dikenali.');
    }

    const user = await this.cariPenggunaById(payload.sub);

    if (!user || !user.isActive) {
      throw new Error('Akun pengguna tidak ditemukan atau sudah dinonaktifkan.');
    }

    return this.terbitkanPasanganTokenUser(user, 'AUTH-RFS');
  }
}