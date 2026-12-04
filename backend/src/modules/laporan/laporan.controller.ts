// Developer ID: Oultra29 — laporan.controller.ts (e-Report DPUPR Kabupaten Karimun)
import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import {
  JENIS_TEMPLATE_LAPORAN_OULTRA29,
  LaporanServiceOultra29,
} from './laporan.service';

const optionalNumberNullish = z.preprocess(
  (v) => (v === null || v === undefined || v === '' ? undefined : Number(v)),
  z.number().finite().optional(),
);

const optionalStringNullish = z.preprocess(
  (v) => (v === null || v === undefined ? undefined : String(v).trim() || undefined),
  z.string().optional(),
);

const dokumentasiItemSchema = z.object({
  judulFoto: z.string().trim().min(1).max(200),
  urlFile: z.string().trim().min(3).max(500),
  tahapProgres: z.enum(['0%', '25%', '50%', '75%', '100%', 'PROGRES']).default('PROGRES'),
  persentaseSaatFoto: z.coerce.number().min(0).max(100).default(0),
  latitude: optionalNumberNullish,
  longitude: optionalNumberNullish,
  lokasiDeskripsi: optionalStringNullish,
  waktuPengambilan: optionalStringNullish,
  keteranganTeknis: optionalStringNullish,
});

const detailRealisasiItemSchema = z.object({
  itemRabId: z.string().trim().min(1).optional().nullable(),
  volumePeriodeIni: z.coerce.number().min(0),
  volumePeriodeLalu: z.coerce.number().min(0).default(0),
  bobotPeriodeIniPersen: z.coerce.number().min(0).max(100),
  bobotPeriodeLaluPersen: z.coerce.number().min(0).max(100).default(0),
  totalVolumeKumulatif: z.coerce.number().min(0),
  totalBobotKumulatifPersen: z.coerce.number().min(0).max(100),
  dataPerhitunganTeknis: z.record(z.string(), z.unknown()).optional().nullable(),
});

const buatLaporanSchema = z.object({
  paketId: z.string().trim().min(3),
  kodeBidang: z.enum(['BM', 'BK', 'CK', 'SDA', 'TR']),
  jenisTemplate: z.enum(JENIS_TEMPLATE_LAPORAN_OULTRA29),
  nomorLaporan: z.string().trim().min(3).max(100),
  periodeLaporan: z.string().trim().min(3).max(100),
  tanggalLaporan: z.string().trim().min(8),
  progresRencanaPersen: z.coerce.number().min(0).max(100),
  progresRealisasiPersen: z.coerce.number().min(0).max(100),
  progresKeuanganPersen: optionalNumberNullish,
  ringkasanPekerjaan: z.string().trim().min(3).max(3000),
  kendalaDanSolusi: optionalStringNullish,
  dataTemplateSpesifik: z.record(z.string(), z.unknown()).default({}),
  dokumentasiPekerjaan: z.array(dokumentasiItemSchema).optional().default([]),
  detailRealisasiItem: z.array(detailRealisasiItemSchema).optional().default([]),
});

// Tahap 2-8: Skema verifikasi, pelengkapan/pengubahan isi, TTE Konsultan/PPTK/PPK & alur berjenjang (Oultra29)
const verifikasiLaporanSchema = z.object({
  kodeBidang: z.enum(['BM', 'BK', 'CK', 'SDA', 'TR']),
  statusVerifikasi: z.enum(['DISETUJUI', 'REVISI']),
  catatanVerifikator: optionalStringNullish,
  tandaTanganKonsultan: z.boolean().optional(),
  ttePptk: z.boolean().optional(),
  ttePpkMengetahui: z.boolean().optional(),
  tahapAlur: z
    .enum([
      'PENGAWAS_LAPANGAN_PENYEDIA',
      'PELAKSANA_LAPANGAN',
      'DIREKTUR_PENYEDIA_JASA',
      'INSPECTOR',
      'SUPERVISI_ENGINEERING',
      'DIREKTUR_KONSULTAN_PENGAWAS',
      'KONSULTAN_PENGAWAS',
      'PEMBANTU_PPTK_PENGAWAS_LAPANGAN',
      'PPTK',
      'PPK_MENGETAHUI',
    ])
    .optional(),
  ttePenyediaJasa: z.boolean().optional(),
  tteKonsultanPengawas: z.boolean().optional(),
  uraianPekerjaan: z.string().optional(),
  kendalaLapangan: z.string().nullable().optional(),
  rencanaTindakLanjut: z.string().nullable().optional(),
  jumlahTenagaKerja: z.number().int().min(0).nullable().optional(),
});

function normalisasiPayloadLaporanOultra29(rawBody: unknown): Record<string, unknown> {
  if (!rawBody || typeof rawBody !== 'object') {
    return {};
  }
  const src = rawBody as Record<string, unknown>;

  const kodeBidang = String(src.kodeBidang ?? 'SDA').trim().toUpperCase();
  const tanggalLaporan = String(
    src.tanggalLaporan ?? new Date().toISOString().slice(0, 10),
  ).trim();
  const jenisTemplate = String(src.jenisTemplate ?? 'LAPORAN_MINGGUAN').trim();

  // Normalisasi paketId jika masih menggunakan placeholder default form frontend
  let paketId = String(src.paketId ?? '').trim();
  if (!paketId || paketId === 'PKT-SDA-2026-009') {
    paketId = kodeBidang === 'SDA' ? 'SDA-2026-001' : paketId;
  }

  // Normalisasi angka progres (mendukung format useFormLaporanOultra29 maupun kanonik)
  const progresRealisasi = Number(
    src.progresRealisasiPersen ?? src.progresFisik ?? 0,
  );
  const progresRencana = Number(
    src.progresRencanaPersen ?? src.progresFisik ?? progresRealisasi,
  );
  const progresKeuangan =
    src.progresKeuanganPersen ?? src.realisasiKeuanganPersen ?? undefined;

  // Normalisasi teks laporan
  const daftarItemRab = Array.isArray(src.detailRealisasiItem) ? (src.detailRealisasiItem as Array<Record<string, unknown>>) : [];
  const ringkasanOtomatisRab = daftarItemRab
    .filter((it) => Number(it.volumeMingguIni ?? 0) > 0 || Number(it.totalVolumeKumulatif ?? 0) > 0)
    .map((it) => `${String(it.uraianPekerjaan ?? '').trim()} (${Number(it.totalBobotKumulatifPersen ?? 0).toFixed(2)}%)`)
    .filter(Boolean)
    .join('; ');
  const ringkasanPekerjaan = String(
    src.ringkasanPekerjaan ?? src.uraianPekerjaan ?? (ringkasanOtomatisRab || 'Laporan Kemajuan Pekerjaan Mingguan'),
  ).trim();
  const kendalaDanSolusi =
    src.kendalaDanSolusi ?? src.kendalaDanMitigasi ?? undefined;

  const periodeLaporan = String(
    src.periodeLaporan ?? `Periode ${tanggalLaporan} (${jenisTemplate})`,
  ).trim();

  // Normalisasi array dokumentasi (mendukung `dokumentasi` maupun `dokumentasiPekerjaan`)
  const rawDok = Array.isArray(src.dokumentasiPekerjaan)
    ? src.dokumentasiPekerjaan
    : Array.isArray(src.dokumentasi)
      ? src.dokumentasi
      : [];

  const dokumentasiPekerjaan = rawDok.map((item, index) => {
    const d = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return {
      judulFoto: String(
        d.judulFoto ?? d.judulDokumentasi ?? `Dokumentasi Lapangan #${index + 1}`,
      ).trim(),
      urlFile: String(d.urlFile ?? d.filePathAman ?? '').trim(),
      tahapProgres: d.tahapProgres ?? 'PROGRES',
      persentaseSaatFoto: d.persentaseSaatFoto ?? progresRealisasi,
      latitude: d.latitude ?? src.latitude ?? undefined,
      longitude: d.longitude ?? src.longitude ?? undefined,
      lokasiDeskripsi:
        d.lokasiDeskripsi ?? d.lokasiKegiatan ?? src.lokasiKegiatan ?? undefined,
      waktuPengambilan: d.waktuPengambilan ?? d.diambilPada ?? undefined,
      keteranganTeknis:
        d.keteranganTeknis ?? d.keteranganFoto ?? undefined,
    };
  });

  // Gabungkan atribut tambahan frontend ke dataTemplateSpesifik
  const existingSpesifik =
    src.dataTemplateSpesifik && typeof src.dataTemplateSpesifik === 'object'
      ? (src.dataTemplateSpesifik as Record<string, unknown>)
      : {};

  const dataTemplateSpesifik: Record<string, unknown> = {
    ...existingSpesifik,
    ...(src.namaPaket !== undefined ? { namaPaket: src.namaPaket } : {}),
    ...(src.sipekakRefId !== undefined ? { sipekakRefId: src.sipekakRefId } : {}),
    ...(src.lokasiKegiatan !== undefined ? { lokasiKegiatan: src.lokasiKegiatan } : {}),
    ...(src.latitude !== undefined ? { latitude: src.latitude } : {}),
    ...(src.longitude !== undefined ? { longitude: src.longitude } : {}),
    ...(src.tenagaKerjaPria !== undefined ? { tenagaKerjaPria: Number(src.tenagaKerjaPria) } : {}),
    ...(src.tenagaKerjaWanita !== undefined
      ? { tenagaKerjaWanita: Number(src.tenagaKerjaWanita) }
      : {}),
    ...(src.catatanEvaluasiPptk !== undefined
      ? { catatanEvaluasiPptk: src.catatanEvaluasiPptk }
      : {}),
    ...(src.pelapor !== undefined ? { pelapor: src.pelapor } : {}),
    ...(src.rantaiIdLaporan !== undefined ? { rantaiIdLaporan: src.rantaiIdLaporan } : {}),
  };

  return {
    ...src,
    detailRealisasiItem: Array.isArray(src.detailRealisasiItem) ? src.detailRealisasiItem : [],
    paketId,
    kodeBidang,
    jenisTemplate,
    periodeLaporan,
    tanggalLaporan,
    progresRencanaPersen: progresRencana,
    progresRealisasiPersen: progresRealisasi,
    progresKeuanganPersen: progresKeuangan,
    ringkasanPekerjaan,
    kendalaDanSolusi,
    dataTemplateSpesifik,
    dokumentasiPekerjaan,
  };
}

export class LaporanControllerOultra29 {
  constructor(private readonly service: LaporanServiceOultra29) {}

  public submitLaporan = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    const normalizedBody = normalisasiPayloadLaporanOultra29(request.body);
    const parsed = buatLaporanSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Payload laporan atau dokumentasi pekerjaan tidak valid: ' + parsed.error.issues.map((i) => i.path.join('.') + ': ' + i.message).join('; '),
        errors: parsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    const user = (
      request as FastifyRequest & {
        user?: { sub: string; role: string };
      }
    ).user;

    try {
      // Normalisasi detailRealisasiItem agar itemRabId selalu string & dukung Tahap 4 pengiriman ulang perbaikan (Oultra29)
      const detailRealisasiNormal = (parsed.data.detailRealisasiItem ?? []).map((item) => ({
        ...item,
        itemRabId: item.itemRabId ?? '',
      }));

      const hasil = await this.service.buatDanKirimLaporan({
        ...parsed.data,
        detailRealisasiItem: detailRealisasiNormal,
        pelaporUserId: user?.sub ?? 'SYSTEM-OULTRA29',
        pelaporRole: user?.role ?? 'PENGAWAS',
      });

      return reply.code(201).send({
        success: true,
        message: `${parsed.data.jenisTemplate} dan ${hasil.jumlahDokumentasi} dokumentasi pekerjaan berhasil disimpan, dirangkai ke Oultra29ChainId, dan disinkronkan ke SIPeKaK.`,
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal menyimpan laporan pekerjaan.';
      return reply.code(422).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  };

  public verifikasiBerjenjang = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    const params = request.params as { laporanId?: string };
    if (!params.laporanId) {
      return reply.code(400).send({
        success: false,
        message: 'Parameter laporanId wajib disertakan.',
        developerId: 'Oultra29',
      });
    }

    const parsed = verifikasiLaporanSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Data verifikasi berjenjang tidak valid.',
        errors: parsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    const user = (
      request as FastifyRequest & {
        user?: { sub: string; role: string; peranKanoni?: string | null };
      }
    ).user;

    try {
      const hasil = await this.service.verifikasiLaporanBerjenjang({
        laporanId: params.laporanId,
        kodeBidang: parsed.data.kodeBidang,
        statusVerifikasi: parsed.data.statusVerifikasi,
        catatanVerifikator: parsed.data.catatanVerifikator,
        tandaTanganKonsultan: parsed.data.tandaTanganKonsultan,
        ttePptk: parsed.data.ttePptk,
        ttePpkMengetahui: parsed.data.ttePpkMengetahui,
        tahapAlur: parsed.data.tahapAlur,
        uraianPekerjaan: parsed.data.uraianPekerjaan,
        kendalaLapangan: parsed.data.kendalaLapangan,
        rencanaTindakLanjut: parsed.data.rencanaTindakLanjut,
        jumlahTenagaKerja: parsed.data.jumlahTenagaKerja,
        verifikatorUserId: user?.sub ?? 'SYSTEM-OULTRA29',
        verifikatorRole: user?.peranKanoni ?? user?.role ?? 'PPTK',
      });

      return reply.code(200).send({
        success: true,
        message: 'Status verifikasi berjenjang laporan berhasil diperbarui.',
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal memverifikasi laporan.';
      return reply.code(422).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  };

  public listByPaket = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    const params = request.params as { paketId?: string };
    if (!params.paketId) {
      return reply.code(400).send({
        success: false,
        message: 'Parameter paketId wajib disertakan.',
        developerId: 'Oultra29',
      });
    }

    const daftar = await this.service.daftarLaporanPerPaket(params.paketId);
    return reply.code(200).send({
      success: true,
      total: daftar.length,
      data: daftar,
      developerId: 'Oultra29',
    });
  };
}





