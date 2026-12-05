// File: backend/src/modules/laporan/laporan.helpers.ts
// Developer ID: Oultra29 | Tipe & Helper Murni Modul Laporan DPUPR Karimun
import type { HasilRantaiIdOultra29 } from '../../security/chain-id.strong';

export const JENIS_TEMPLATE_LAPORAN_OULTRA29 = [
  'LAPORAN_HARIAN',
  'LAPORAN_MINGGUAN_TENAGA_KERJA',
  'LAPORAN_MINGGUAN',
  'LAPORAN_BULANAN',
  'TIME_SCHEDULE',
  'LAPORAN_PERKEMBANGAN_KEGIATAN',
  'LAPORAN_PENGENDALIAN_EVALUASI',
] as const;

export type JenisTemplateLaporanOultra29 =
  (typeof JENIS_TEMPLATE_LAPORAN_OULTRA29)[number];

export type JenisLaporanPrisma =
  | 'HARIAN'
  | 'MINGGUAN_BOBOT'
  | 'MINGGUAN_NAKER'
  | 'BULANAN';

export type StatusVerifikasiPrisma =
  | 'TERKIRIM'
  | 'DITINJAU_PPTK'
  | 'DISETUJUI_PPK'
  | 'PERLU_PERBAIKAN';

export interface ItemDokumentasiPekerjaanInput {
  judulFoto: string;
  urlFile: string;
  tahapProgres: '0%' | '25%' | '50%' | '75%' | '100%' | 'PROGRES';
  persentaseSaatFoto: number;
  latitude?: number;
  longitude?: number;
  lokasiDeskripsi?: string;
  waktuPengambilan?: string;
  keteranganTeknis?: string;
  mimeType?: string;
}

export interface BuatLaporanPekerjaanInput {
  paketId: string;
  kodeBidang: 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
  jenisTemplate: JenisTemplateLaporanOultra29;
  nomorLaporan: string;
  periodeLaporan: string;
  tanggalLaporan: string;
  progresRencanaPersen: number;
  progresRealisasiPersen: number;
  progresKeuanganPersen?: number;
  ringkasanPekerjaan: string;
  kendalaDanSolusi?: string;
  dataTemplateSpesifik: Record<string, unknown>;
  detailRealisasiItem?: Array<{
    itemRabId: string;
    volumePeriodeIni: number;
    volumePeriodeLalu: number;
    bobotPeriodeIniPersen: number;
    bobotPeriodeLaluPersen: number;
    totalVolumeKumulatif: number;
    totalBobotKumulatifPersen: number;
    dataPerhitunganTeknis?: Record<string, unknown> | null;
  }>;
  dokumentasiPekerjaan: ItemDokumentasiPekerjaanInput[];
  pelaporUserId: string;
  pelaporRole: string;
}

export type TahapAlurVerifikasiOultra29 =
  | 'PENGAWAS_LAPANGAN_PENYEDIA'
  | 'PELAKSANA_LAPANGAN'
  | 'DIREKTUR_PENYEDIA_JASA'
  | 'INSPECTOR'
  | 'SUPERVISI_ENGINEERING'
  | 'DIREKTUR_KONSULTAN_PENGAWAS'
  | 'KONSULTAN_PENGAWAS'
  | 'PEMBANTU_PPTK_PENGAWAS_LAPANGAN'
  | 'PPTK'
  | 'PPK_MENGETAHUI';

export interface VerifikasiBerjenjangInput {
  laporanId: string;
  kodeBidang: 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
  statusVerifikasi: 'DISETUJUI' | 'REVISI';
  catatanVerifikator?: string;
  tandaTanganKonsultan?: boolean;
  ttePptk?: boolean;
  ttePpkMengetahui?: boolean;
  tahapAlur?: TahapAlurVerifikasiOultra29;
  uraianPekerjaan?: string;
  kendalaLapangan?: string | null;
  rencanaTindakLanjut?: string | null;
  jumlahTenagaKerja?: number | null;
  verifikatorUserId: string;
  verifikatorRole: string;
}

export interface FilterDaftarLaporanInput {
  paketId?: string;
  kodeBidang?: 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
  statusVerifikasi?: StatusVerifikasiPrisma;
}

export function mapJenisLaporanPrisma(
  jenis: JenisTemplateLaporanOultra29,
): JenisLaporanPrisma {
  switch (jenis) {
    case 'LAPORAN_HARIAN':
      return 'HARIAN';
    case 'LAPORAN_MINGGUAN_TENAGA_KERJA':
      return 'MINGGUAN_NAKER';
    case 'LAPORAN_MINGGUAN':
    case 'LAPORAN_PERKEMBANGAN_KEGIATAN':
      return 'MINGGUAN_BOBOT';
    case 'LAPORAN_BULANAN':
    case 'TIME_SCHEDULE':
    case 'LAPORAN_PENGENDALIAN_EVALUASI':
      return 'BULANAN';
  }
}

export function isWewenangPembantuPptk(
  jenisLaporan?: string | null,
  jenisTemplateAsli?: string | null,
): boolean {
  const j = String(jenisLaporan || '').toUpperCase();
  const t = String(jenisTemplateAsli || '').toUpperCase();
  return (
    j === 'HARIAN' ||
    j === 'MINGGUAN_NAKER' ||
    t === 'LAPORAN_HARIAN' ||
    t === 'LAPORAN_MINGGUAN_TENAGA_KERJA'
  );
}

export function isDokumenBulananAtauTimeSchedule(
  jenisLaporan?: string | null,
  jenisTemplateAsli?: string | null,
): boolean {
  const j = String(jenisLaporan || '').toUpperCase();
  const t = String(jenisTemplateAsli || '').toUpperCase();
  return (
    j === 'BULANAN' ||
    t === 'LAPORAN_BULANAN' ||
    t === 'TIME_SCHEDULE' ||
    t === 'LAPORAN_PENGENDALIAN_EVALUASI'
  );
}

export function tentukanAntreanAwalLaporan(
  jenis: JenisTemplateLaporanOultra29,
): 'PEMBANTU_PPTK' | 'PPTK' {
  return isWewenangPembantuPptk(mapJenisLaporanPrisma(jenis), jenis)
    ? 'PEMBANTU_PPTK'
    : 'PPTK';
}

export function mapScopeTemplateOultra29(
  jenis: JenisTemplateLaporanOultra29,
): string {
  switch (jenis) {
    case 'LAPORAN_HARIAN':
      return 'HARIAN_OULTRA29';
    case 'LAPORAN_MINGGUAN_TENAGA_KERJA':
      return 'MINGGUAN_NAKER_OULTRA29';
    case 'LAPORAN_MINGGUAN':
      return 'MINGGUAN_OULTRA29';
    case 'LAPORAN_BULANAN':
      return 'BULANAN_OULTRA29';
    case 'TIME_SCHEDULE':
      return 'TIME_SCHEDULE_OULTRA29';
    case 'LAPORAN_PERKEMBANGAN_KEGIATAN':
      return 'PERKEMBANGAN_KEGIATAN_OULTRA29';
    case 'LAPORAN_PENGENDALIAN_EVALUASI':
      return 'PENGENDALIAN_EVALUASI_OULTRA29';
  }
}

export function ekstrakChainIdOultra29(rantai: HasilRantaiIdOultra29): string {
  const raw = rantai as unknown as Record<string, unknown>;
  const val = raw.chainId ?? raw.nodeId ?? rantai.chainHash ?? 'CHAIN-OULTRA29';
  return String(val);
}

export function adalahUuidValid(nilai: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    nilai.trim(),
  );
}

export function tebakMimeType(urlFile: string, explicit?: string): string {
  if (explicit && explicit.trim()) return explicit.trim();
  const clean = urlFile.toLowerCase().split('?')[0];
  if (clean.endsWith('.png')) return 'image/png';
  if (clean.endsWith('.webp')) return 'image/webp';
  if (clean.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

export function ekstrakPeriodeAngka(periodeStr: string): number | null {
  const match = periodeStr.match(/\d+/);
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function ekstrakKodeBidangPaket(
  pkt: Record<string, any> | null | undefined,
): string {
  if (!pkt) return 'SDA';
  const raw =
    pkt.bidang?.kodeBidang ??
    pkt.bidang?.kode_bidang ??
    pkt.kodeBidang ??
    pkt.kode_bidang ??
    'SDA';
  return String(raw).trim().toUpperCase();
}