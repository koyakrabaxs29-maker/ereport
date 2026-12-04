// ============================================================================
// File         : backend/src/security/jwt-session.util.ts
// Aplikasi     : e-Report DPUPR Kabupaten Karimun
// Developer ID : Oultra29
// Tujuan       : Penerbitan & verifikasi JWT berbatas waktu serta MFA/2FA (TOTP)
// ============================================================================

import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import type { PeranPengguna } from '@prisma/client';

export type TipeTokenSesiOultra29 = 'access' | 'refresh' | 'mfa_challenge';

export interface KlaimTokenSesiOultra29 {
  sub: string; // ID pengguna di e-Report
  nip: string;
  peranKode: PeranPengguna;
  bidangId: string | null;
  typ: TipeTokenSesiOultra29;
  mfaVerified: boolean;
  jti: string;
  iss: string;
  iat: number;
  exp: number;
  dev: 'Oultra29';
}

export interface PasanganTokenSesiOultra29 {
  accessToken: string;
  refreshToken: string;
  accessExpiresInSec: number;
  refreshExpiresInSec: number;
}

export interface HasilVerifikasiTokenOultra29 {
  valid: boolean;
  klaim?: KlaimTokenSesiOultra29;
  alasan?: 'KADALUWARSA' | 'TIDAK_VALID' | 'TIPE_SALAH';
}

const ISSUER_OULTRA29 = 'e-Report-DPUPR-Karimun-Oultra29';

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const mod = padded.length % 4;
  const normalized = mod === 0 ? padded : padded + '='.repeat(4 - mod);
  return Buffer.from(normalized, 'base64').toString('utf8');
}

function ambilSecretJwt(tipe: TipeTokenSesiOultra29): string {
  const accessSecret = (process.env.JWT_ACCESS_SECRET ?? '').trim();
  const refreshSecret = (process.env.JWT_REFRESH_SECRET ?? '').trim();
  const mfaSecret = (process.env.JWT_MFA_CHALLENGE_SECRET ?? refreshSecret).trim();

  const terpilih =
    tipe === 'access'
      ? accessSecret
      : tipe === 'refresh'
        ? refreshSecret
        : mfaSecret;

  if (terpilih.length < 32) {
    throw new Error(`Secret JWT untuk tipe '${tipe}' belum memenuhi panjang minimal 32 karakter.`);
  }
  return terpilih;
}

function parseDurasiKeDetik(nilai: string | undefined, fallbackDetik: number): number {
  if (!nilai) return fallbackDetik;
  const trimmed = nilai.trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }
  const match = /^(\d+)([smhd])$/.exec(trimmed);
  if (!match) return fallbackDetik;
  const angka = Number(match[1]);
  const satuan = match[2];
  if (satuan === 's') return angka;
  if (satuan === 'm') return angka * 60;
  if (satuan === 'h') return angka * 3600;
  return angka * 86400;
}

function tandaTanganJwtHs256(unsignedToken: string, secret: string): string {
  const sig = createHmac('sha256', secret).update(unsignedToken).digest();
  return base64UrlEncode(sig);
}

/**
 * Menerbitkan satu JWT dengan masa berlaku (`exp`) eksplisit.
 */
export function terbitkanTokenOultra29(params: {
  userId: string;
  nip: string;
  peranKode: PeranPengguna;
  bidangId: string | null;
  tipe: TipeTokenSesiOultra29;
  mfaVerified: boolean;
  durasiDetik: number;
}): string {
  const sekarangDetik = Math.floor(Date.now() / 1000);
  const secret = ambilSecretJwt(params.tipe);

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const klaim: KlaimTokenSesiOultra29 = {
    sub: params.userId,
    nip: params.nip,
    peranKode: params.peranKode,
    bidangId: params.bidangId,
    typ: params.tipe,
    mfaVerified: params.mfaVerified,
    jti: `jti-o29-${randomUUID()}`,
    iss: ISSUER_OULTRA29,
    iat: sekarangDetik,
    exp: sekarangDetik + Math.max(30, params.durasiDetik),
    dev: 'Oultra29',
  };

  const payloadEncoded = base64UrlEncode(JSON.stringify(klaim));
  const unsignedToken = `${header}.${payloadEncoded}`;
  const signature = tandaTanganJwtHs256(unsignedToken, secret);

  return `${unsignedToken}.${signature}`;
}

/**
 * Menerbitkan pasangan Access Token dan Refresh Token setelah autentikasi
 * (dan verifikasi MFA/2FA apabila diaktifkan pada akun).
 */
export function terbitkanPasanganSesiOultra29(params: {
  userId: string;
  nip: string;
  peranKode: PeranPengguna;
  bidangId: string | null;
  mfaVerified: boolean;
}): PasanganTokenSesiOultra29 {
  const accessExpiresInSec = parseDurasiKeDetik(process.env.JWT_ACCESS_EXPIRES_IN, 900); // 15 menit
  const refreshExpiresInSec = parseDurasiKeDetik(
    process.env.JWT_REFRESH_EXPIRES_IN,
    7 * 86400,
  ); // 7 hari

  const accessToken = terbitkanTokenOultra29({
    userId: params.userId,
    nip: params.nip,
    peranKode: params.peranKode,
    bidangId: params.bidangId,
    tipe: 'access',
    mfaVerified: params.mfaVerified,
    durasiDetik: accessExpiresInSec,
  });

  const refreshToken = terbitkanTokenOultra29({
    userId: params.userId,
    nip: params.nip,
    peranKode: params.peranKode,
    bidangId: params.bidangId,
    tipe: 'refresh',
    mfaVerified: params.mfaVerified,
    durasiDetik: refreshExpiresInSec,
  });

  return {
    accessToken,
    refreshToken,
    accessExpiresInSec,
    refreshExpiresInSec,
  };
}

/**
 * Menerbitkan token tantangan MFA/2FA berumur singkat (default 5 menit)
 * sebelum sesi penuh diterbitkan.
 */
export function terbitkanTantanganMfaOultra29(params: {
  userId: string;
  nip: string;
  peranKode: PeranPengguna;
  bidangId: string | null;
}): { mfaToken: string; expiresInSec: number } {
  const expiresInSec = parseDurasiKeDetik(process.env.JWT_MFA_CHALLENGE_EXPIRES_IN, 300);
  const mfaToken = terbitkanTokenOultra29({
    userId: params.userId,
    nip: params.nip,
    peranKode: params.peranKode,
    bidangId: params.bidangId,
    tipe: 'mfa_challenge',
    mfaVerified: false,
    durasiDetik: expiresInSec,
  });

  return { mfaToken, expiresInSec };
}

/**
 * Memverifikasi tanda tangan, masa kedaluwarsa (`exp`), dan tipe token sesi.
 */
export function verifikasiTokenSesiOultra29(
  token: string,
  tipeDiharapkan: TipeTokenSesiOultra29,
): HasilVerifikasiTokenOultra29 {
  try {
    if (!token || typeof token !== 'string') {
      return { valid: false, alasan: 'TIDAK_VALID' };
    }
    const bagian = token.split('.');
    if (bagian.length !== 3) {
      return { valid: false, alasan: 'TIDAK_VALID' };
    }

    const [headerB64, payloadB64, sigB64] = bagian;
    const secret = ambilSecretJwt(tipeDiharapkan);
    const unsignedToken = `${headerB64}.${payloadB64}`;
    const ekspektasiSig = tandaTanganJwtHs256(unsignedToken, secret);

    const bufSigAktual = Buffer.from(sigB64, 'utf8');
    const bufSigEkspektasi = Buffer.from(ekspektasiSig, 'utf8');
    if (
      bufSigAktual.length !== bufSigEkspektasi.length ||
      !timingSafeEqual(bufSigAktual, bufSigEkspektasi)
    ) {
      return { valid: false, alasan: 'TIDAK_VALID' };
    }

    const klaim = JSON.parse(base64UrlDecode(payloadB64)) as KlaimTokenSesiOultra29;
    if (klaim.iss !== ISSUER_OULTRA29 || klaim.dev !== 'Oultra29') {
      return { valid: false, alasan: 'TIDAK_VALID' };
    }

    if (klaim.typ !== tipeDiharapkan) {
      return { valid: false, alasan: 'TIPE_SALAH' };
    }

    const sekarangDetik = Math.floor(Date.now() / 1000);
    if (typeof klaim.exp !== 'number' || klaim.exp <= sekarangDetik) {
      return { valid: false, alasan: 'KADALUWARSA' };
    }

    return { valid: true, klaim };
  } catch {
    return { valid: false, alasan: 'TIDAK_VALID' };
  }
}

/**
 * Dekode Base32 sederhana untuk rahasia TOTP Authenticator (MFA/2FA).
 */
function dekodeBase32(base32: string): Buffer {
  const alfabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bersih = base32.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (let i = 0; i < bersih.length; i += 1) {
    const idx = alfabet.indexOf(bersih[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(output);
}

/**
 * Menghitung kode TOTP 6 digit berbasis RFC 6238 untuk langkah waktu tertentu.
 */
export function hitungTotpOultra29(
  secretBase32: string,
  langkahWaktu: number,
  digit = 6,
): string {
  const keyBuf = dekodeBase32(secretBase32);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigInt64BE(BigInt(langkahWaktu), 0);

  const hmac = createHmac('sha1', keyBuf).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;

  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = binary % 10 ** digit;
  return String(otp).padStart(digit, '0');
}

/**
 * Memverifikasi kode MFA/2FA (TOTP 6 digit) dengan toleransi ±1 interval 30 detik.
 */
export function verifikasiKodeMfaTotpOultra29(
  secretBase32: string,
  kodeInput: string,
  windowLangkah = 1,
  epochMs = Date.now(),
): boolean {
  const kodeBersih = (kodeInput ?? '').trim();
  if (!/^\d{6}$/.test(kodeBersih) || !secretBase32) {
    return false;
  }

  const intervalDetik = 30;
  const langkahSekarang = Math.floor(Math.floor(epochMs / 1000) / intervalDetik);

  for (let offset = -windowLangkah; offset <= windowLangkah; offset += 1) {
    const kandidat = hitungTotpOultra29(secretBase32, langkahSekarang + offset, 6);
    const bufA = Buffer.from(kodeBersih, 'utf8');
    const bufB = Buffer.from(kandidat, 'utf8');
    if (bufA.length === bufB.length && timingSafeEqual(bufA, bufB)) {
      return true;
    }
  }

  return false;
}

/**
 * Menghasilkan secret TOTP acak untuk pendaftaran MFA/2FA akun sensitif.
 */
export function buatSecretTotpBaruOultra29(): string {
  const alfabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const raw = randomBytes(20);
  let hasil = '';
  for (let i = 0; i < raw.length; i += 1) {
    hasil += alfabet[raw[i] % alfabet.length];
  }
  return hasil;
}