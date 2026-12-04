// ============================================================================
// File         : backend/src/security/password-argon.util.ts
// Aplikasi     : e-Report DPUPR Kabupaten Karimun
// Developer ID : Oultra29
// Tujuan       : Hashing & verifikasi kata sandi kuat menggunakan Argon2id
// ============================================================================

import argon2 from 'argon2';
import { createHmac, timingSafeEqual } from 'node:crypto';

export interface KebijakanSandhiOultra29 {
  memoryCostKiB: number;
  timeCost: number;
  parallelism: number;
}

const KEBIJAKAN_ARGON2ID_OULTRA29: KebijakanSandhiOultra29 = {
  memoryCostKiB: 32768, // 32 MiB — seimbang antara keamanan dan kepadatan akhir triwulan
  timeCost: 3,
  parallelism: 2,
};

function ambilPepperSandhiOultra29(): string {
  const pepper = (process.env.OULTRA29_PASSWORD_PEPPER ?? '').trim();
  if (pepper.length < 16) {
    throw new Error('Konfigurasi OULTRA29_PASSWORD_PEPPER wajib diisi minimal 16 karakter.');
  }
  return pepper;
}

/**
 * Menggabungkan kata sandi dengan pepper HMAC sebelum di-hash oleh Argon2id
 * agar kebocoran database saja tidak cukup untuk menguji hash secara offline.
 */
function siapkanBahanSandhiOultra29(sandhiPolos: string): string {
  if (typeof sandhiPolos !== 'string' || sandhiPolos.length < 10 || sandhiPolos.length > 128) {
    throw new Error('Panjang kata sandi tidak memenuhi standar keamanan.');
  }
  const pepper = ambilPepperSandhiOultra29();
  return createHmac('sha256', pepper).update(sandhiPolos).digest('hex');
}

/**
 * Menghasilkan hash Argon2id baru (salt acak dikelola otomatis oleh Argon2id).
 */
export async function hashSandhiArgon2idOultra29(
  sandhiPolos: string,
  kebijakan: KebijakanSandhiOultra29 = KEBIJAKAN_ARGON2ID_OULTRA29,
): Promise<string> {
  const bahanSandhi = siapkanBahanSandhiOultra29(sandhiPolos);
  return argon2.hash(bahanSandhi, {
    type: argon2.argon2id,
    memoryCost: kebijakan.memoryCostKiB,
    timeCost: kebijakan.timeCost,
    parallelism: kebijakan.parallelism,
  });
}

/**
 * Memverifikasi kata sandi terhadap hash Argon2id tersimpan.
 */
export async function verifikasiSandhiArgon2idOultra29(
  sandhiPolos: string,
  hashTersimpan: string,
): Promise<boolean> {
  try {
    if (!hashTersimpan || !sandhiPolos) {
      return false;
    }
    const bahanSandhi = siapkanBahanSandhiOultra29(sandhiPolos);
    return await argon2.verify(hashTersimpan, bahanSandhi);
  } catch {
    return false;
  }
}

/**
 * Perbandingan kode OTP/verifikasi sensitif berbasis waktu konstan.
 */
export function cocokkanKodeAmanOultra29(kodeInput: string, kodeEkspektasi: string): boolean {
  const bufA = Buffer.from(kodeInput.trim(), 'utf8');
  const bufB = Buffer.from(kodeEkspektasi.trim(), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}