// File: backend/src/routes/paket.helpers.ts
// Developer ID: Oultra29 | Skema & Helper Rute Paket Pekerjaan
import crypto from 'node:crypto';
import { z } from 'zod';

export const DEVELOPER_ID_PAKET = 'Oultra29';

export const createPaketManualSchema = z.object({
  kodePaket: z.string().min(3, 'Kode pekerjaan minimal 3 karakter').max(64).trim(),
  namaPaket: z.string().min(5, 'Judul pekerjaan minimal 5 karakter').max(255).trim(),
  lokasiPekerjaan: z.string().max(255).trim().optional(),
  tahunAnggaran: z.coerce.number().int().min(2024).max(2035).default(2026),
  triwulanTarget: z.coerce.number().int().min(1).max(4).optional(),
  nilaiKontrak: z.coerce.number().nonnegative().default(0),
  ppkUserId: z.string().uuid('ID PPK tidak valid'),
  pptkUserId: z.string().uuid('ID PPTK tidak valid'),
});

export const assignPengawasSchema = z.object({
  pengawasUserId: z.string().uuid('ID Pengawas pekerjaan tidak valid'),
});

export const kendaliPenugasanSchema = z.object({
  pengawasUserId: z.string().uuid('ID Pengawas pekerjaan tidak valid'),
  catatanPenugasan: z.string().max(500).trim().optional(),
});

export function generateSha256(payload: string): string {
  return crypto
    .createHash('sha256')
    .update(`${DEVELOPER_ID_PAKET}|${payload}|${new Date().toISOString()}`)
    .digest('hex');
}
