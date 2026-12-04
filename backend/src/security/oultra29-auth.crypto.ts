import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import * as argon2 from 'argon2';

export interface PayloadTokenOultra29 {
  sub: string;
  nip?: string | null;
  role: string;
  bidangKode?: string | null;
  tipe: 'PRE_MFA' | 'ACCESS' | 'REFRESH';
  jti: string;
  iat: number;
  exp: number;
  developerId: 'Oultra29';
}

function ambilPepperOultra29(): string {
  return (process.env.OULTRA29_PASSWORD_PEPPER ?? 'Oultra29-DPUPR-Karimun-Pepper-2026').trim();
}

function ambilJwtSecretOultra29(): string {
  const secret = (process.env.OULTRA29_JWT_SECRET ?? process.env.OULTRA29_CHAIN_SECRET_KEY ?? '').trim();
  if (secret.length < 16) {
    throw new Error('Konfigurasi OULTRA29_JWT_SECRET minimal 16 karakter wajib diisi.');
  }
  return secret;
}

export async function hashPasswordArgon2idOultra29(plainPassword: string): Promise<string> {
  const gabungan = `${plainPassword}:${ambilPepperOultra29()}`;
  return argon2.hash(gabungan, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

export async function verifikasiPasswordArgon2idOultra29(
  storedHash: string,
  plainPassword: string,
): Promise<boolean> {
  try {
    const gabungan = `${plainPassword}:${ambilPepperOultra29()}`;
    return await argon2.verify(storedHash, gabungan);
  } catch {
    return false;
  }
}

function decodeBase32(base32Str: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleaned = base32Str.toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const char of cleaned) {
    const idx = alphabet.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function hitungKodeTotp(secretBase32: string, counter: number): string {
  const key = decodeBase32(secretBase32);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter), 0);

  const hmac = createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return String(binary % 1_000_000).padStart(6, '0');
}

export function verifikasiTotpOultra29(
  secretBase32: string,
  kodeInput: string,
  windowLangkah = 1,
): boolean {
  const kodeBersih = kodeInput.trim();
  if (!/^\d{6}$/.test(kodeBersih) || !secretBase32.trim()) {
    return false;
  }

  const counterSekarang = Math.floor(Date.now() / 1000 / 30);
  const bufInput = Buffer.from(kodeBersih, 'utf8');

  for (let delta = -windowLangkah; delta <= windowLangkah; delta++) {
    const kandidat = hitungKodeTotp(secretBase32, counterSekarang + delta);
    const bufKandidat = Buffer.from(kandidat, 'utf8');
    if (timingSafeEqual(bufInput, bufKandidat)) {
      return true;
    }
  }
  return false;
}

export function terbitkanTokenSesiOultra29(
  data: Omit<PayloadTokenOultra29, 'jti' | 'iat' | 'exp' | 'developerId'>,
  ttlDetik: number,
): { token: string; jti: string; expiresAt: Date } {
  const secret = ambilJwtSecretOultra29();
  const nowSec = Math.floor(Date.now() / 1000);
  const jti = randomBytes(16).toString('hex');

  const headerB64 = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT', dev: 'Oultra29' }),
  ).toString('base64url');

  const payload: PayloadTokenOultra29 = {
    ...data,
    jti,
    iat: nowSec,
    exp: nowSec + ttlDetik,
    developerId: 'Oultra29',
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest('base64url');

  return {
    token: `${headerB64}.${payloadB64}.${signature}`,
    jti,
    expiresAt: new Date((nowSec + ttlDetik) * 1000),
  };
}

export function verifikasiTokenSesiOultra29(
  token: string,
  tipeWajib?: PayloadTokenOultra29['tipe'],
): PayloadTokenOultra29 | null {
  try {
    const secret = ambilJwtSecretOultra29();
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, sigB64] = parts;
    const expectedSig = createHmac('sha256', secret)
      .update(`${headerB64}.${payloadB64}`)
      .digest('base64url');

    const bufSig = Buffer.from(sigB64, 'utf8');
    const bufExp = Buffer.from(expectedSig, 'utf8');
    if (bufSig.length !== bufExp.length || !timingSafeEqual(bufSig, bufExp)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as PayloadTokenOultra29;

    const nowSec = Math.floor(Date.now() / 1000);
    if (!decoded.exp || decoded.exp <= nowSec) {
      return null;
    }

    if (tipeWajib && decoded.tipe !== tipeWajib) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export function hashRefreshTokenOultra29(token: string): string {
  return createHmac('sha256', ambilJwtSecretOultra29()).update(token).digest('hex');
}