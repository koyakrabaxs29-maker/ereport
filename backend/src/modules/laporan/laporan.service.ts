// Developer ID: Oultra29 — laporan.service.ts (e-Report DPUPR Kabupaten Karimun)
import type { PrismaClient } from '@prisma/client';
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/oultra29-chain-id.strong';
import { pushProgresKeSipekakOultra29 } from '../sipekak-integration/sipekak-progress-push.service';

export const JENIS_TEMPLATE_LAPORAN_OULTRA29 = [
  'LAPORAN_HARIAN',
  'LAPORAN_MINGGUAN',
  'LAPORAN_BULANAN',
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

export interface VerifikasiBerjenjangInput {
  laporanId: string;
  kodeBidang: 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
  statusVerifikasi: 'DISETUJUI' | 'REVISI';
  catatanVerifikator?: string;
  tandaTanganKonsultan?: boolean;
  ttePptk?: boolean;
  ttePpkMengetahui?: boolean;
  tahapAlur?:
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

function mapJenisLaporanPrisma(
  jenis: JenisTemplateLaporanOultra29,
): JenisLaporanPrisma {
  switch (jenis) {
    case 'LAPORAN_HARIAN':
      return 'HARIAN';
    case 'LAPORAN_MINGGUAN':
    case 'LAPORAN_PERKEMBANGAN_KEGIATAN':
      return 'MINGGUAN_BOBOT';
    case 'LAPORAN_BULANAN':
    case 'LAPORAN_PENGENDALIAN_EVALUASI':
      return 'BULANAN';
  }
}

function mapScopeTemplateOultra29(jenis: JenisTemplateLaporanOultra29): string {
  switch (jenis) {
    case 'LAPORAN_HARIAN':
      return 'LAP-HRN';
    case 'LAPORAN_MINGGUAN':
      return 'LAP-MGG';
    case 'LAPORAN_BULANAN':
      return 'LAP-BLN';
    case 'LAPORAN_PERKEMBANGAN_KEGIATAN':
      return 'LAP-PKB';
    case 'LAPORAN_PENGENDALIAN_EVALUASI':
      return 'LAP-EVL';
  }
}

function ekstrakChainIdOultra29(rantai: HasilRantaiIdOultra29): string {
  const rec = rantai as unknown as Record<string, unknown>;
  const nilai =
    rec.publicChainId ??
    rec.chainId ??
    rec.rantaiId ??
    rec.nodeId ??
    rec.id ??
    rantai.chainHash;
  return String(nilai);
}

function adalahUuidValid(nilai: string): boolean {
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
    nilai.trim(),
  );
}

function tebakMimeType(urlFile: string, explicit?: string): string {
  if (explicit && explicit.trim()) return explicit.trim();
  const clean = urlFile.toLowerCase().split('?')[0];
  if (clean.endsWith('.png')) return 'image/png';
  if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'image/jpeg';
  if (clean.endsWith('.webp')) return 'image/webp';
  return 'image/png';
}

function ekstrakPeriodeAngka(periodeStr: string): number | null {
  const match = periodeStr.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : null;
}

function ekstrakKodeBidangPaket(pkt: Record<string, any> | null | undefined): string {
  if (!pkt) return 'SDA';
  return String(
    pkt.bidang?.kode ??
      pkt.bidang?.kodeBidang ??
      pkt.kodeBidang ??
      pkt.kode_bidang ??
      'SDA',
  ).toUpperCase();
}

export class LaporanServiceOultra29 {
  constructor(private readonly prisma: PrismaClient) {}

  private async cariPaketPekerjaan(db: Record<string, any>, paketRef: string) {
    if (!db.paketPekerjaan) return null;

    if (adalahUuidValid(paketRef) && db.paketPekerjaan.findUnique) {
      return db.paketPekerjaan.findUnique({
        where: { id: paketRef.trim() },
        include: { bidang: true },
      });
    }

    if (db.paketPekerjaan.findFirst) {
      return db.paketPekerjaan.findFirst({
        where: {
          OR: [
            { kodePaket: paketRef.trim() },
            { sipkakPaketId: paketRef.trim() },
          ],
        },
        include: { bidang: true },
      });
    }

    return null;
  }

  public async buatDanKirimLaporan(input: BuatLaporanPekerjaanInput) {
    const deviasiPersen = Number(
      (input.progresRealisasiPersen - input.progresRencanaPersen).toFixed(2),
    );
    const jenisLaporanEnum = mapJenisLaporanPrisma(input.jenisTemplate);
    const periodeAngka = ekstrakPeriodeAngka(input.periodeLaporan);

    const hasilTransaksi = await this.prisma.$transaction(async (tx) => {
      const db = tx as unknown as Record<string, any>;

      const paket = await this.cariPaketPekerjaan(db, input.paketId);
      if (!paket) {
        throw new Error(`Paket pekerjaan '${input.paketId}' tidak ditemukan.`);
      }

      const paketUuidAsli = String(paket.id);
      const bidangPaket = ekstrakKodeBidangPaket(paket);
      if (bidangPaket && bidangPaket !== input.kodeBidang) {
        throw new Error(
          `Ketidakcocokan bidang: paket termasuk bidang '${bidangPaket}', bukan '${input.kodeBidang}'.`,
        );
      }

      const laporanSebelumnya = db.laporanProgress?.findFirst
        ? await db.laporanProgress.findFirst({
            where: { paketId: paketUuidAsli },
            orderBy: { createdAt: 'desc' },
          })
        : null;

      const prevChainHash: string =
        laporanSebelumnya?.chainHash ?? paket.chainHash ?? 'GENESIS-OULTRA29';

      const rantaiLaporan: HasilRantaiIdOultra29 = buatNodeRantaiKuatOultra29({
        scopeKode: `${input.kodeBidang}-${mapScopeTemplateOultra29(input.jenisTemplate)}`,
        entitasTipe: 'LAPORAN_PEKERJAAN',
        entityId: `${paketUuidAsli}:${input.nomorLaporan}`,
        prevChainHash,
        payloadRingkas: [
          `TEMPLATE:${input.jenisTemplate}(${jenisLaporanEnum})`,
          `NOMOR:${input.nomorLaporan}`,
          `RENCANA:${input.progresRencanaPersen}%`,
          `REALISASI:${input.progresRealisasiPersen}%`,
          `DEVIASI:${deviasiPersen}%`,
          `FOTO:${input.dokumentasiPekerjaan.length}`,
          `PELAPOR:${input.pelaporUserId}(${input.pelaporRole})`,
        ].join('|'),
      });

      const laporanPublicChainId = ekstrakChainIdOultra29(rantaiLaporan);
      let hashDokumentasiBerjalan = rantaiLaporan.chainHash;

      const tenagaKerjaDariSpesifik =
        typeof input.dataTemplateSpesifik?.jumlahTenagaKerja === 'number'
          ? input.dataTemplateSpesifik.jumlahTenagaKerja
          : typeof input.dataTemplateSpesifik?.tenagaKerjaPria === 'number' ||
              typeof input.dataTemplateSpesifik?.tenagaKerjaWanita === 'number'
            ? Number(input.dataTemplateSpesifik?.tenagaKerjaPria ?? 0) +
              Number(input.dataTemplateSpesifik?.tenagaKerjaWanita ?? 0)
            : null;

      const rencanaTindakLanjutDariSpesifik =
        typeof input.dataTemplateSpesifik?.rencanaTindakLanjut === 'string'
          ? input.dataTemplateSpesifik.rencanaTindakLanjut
          : `Lanjutkan pemantauan mutu & sinkronisasi SIPeKaK (${input.nomorLaporan}) - Oultra29`;

      const dokumentasiDenganRantai = input.dokumentasiPekerjaan.map(
        (dok, idx) => {
          const rantaiFoto = buatNodeRantaiKuatOultra29({
            scopeKode: `${input.kodeBidang}-DOK-LAP`,
            entitasTipe: 'DOKUMENTASI_PEKERJAAN',
            entityId: `${input.nomorLaporan}-FOTO-${idx + 1}`,
            prevChainHash: hashDokumentasiBerjalan,
            payloadRingkas: [
              `JUDUL:${dok.judulFoto}`,
              `TAHAP:${dok.tahapProgres}`,
              `PROGRES:${dok.persentaseSaatFoto}%`,
              `GPS:${dok.latitude ?? 0},${dok.longitude ?? 0}`,
            ].join('|'),
          });
          const prevHashFoto = hashDokumentasiBerjalan;
          hashDokumentasiBerjalan = rantaiFoto.chainHash;

          const koordinatStr =
            typeof dok.latitude === 'number' && typeof dok.longitude === 'number'
              ? `${dok.latitude}, ${dok.longitude}`
              : (dok.lokasiDeskripsi ?? null);

          const ketGabungan = [
            `[${dok.tahapProgres} | ${dok.persentaseSaatFoto}%]`,
            dok.lokasiDeskripsi ? `Lokasi: ${dok.lokasiDeskripsi}` : null,
            dok.keteranganTeknis ?? null,
          ]
            .filter(Boolean)
            .join(' - ');

          return {
            ...dok,
            urutan: idx + 1,
            paketId: paketUuidAsli,
            judulDokumentasi: dok.judulFoto.slice(0, 160),
            keteranganFoto: ketGabungan || null,
            koordinatLokasi: koordinatStr ? koordinatStr.slice(0, 100) : null,
            filePathAman: dok.urlFile.slice(0, 500),
            mimeType: tebakMimeType(dok.urlFile, dok.mimeType).slice(0, 80),
            diunggahOlehId: input.pelaporUserId,
            publicChainId: ekstrakChainIdOultra29(rantaiFoto),
            prevChainHash: prevHashFoto,
            chainHash: rantaiFoto.chainHash,
          };
        },
      );

      const dataCreateLaporan: Record<string, any> = {
        paketId: paketUuidAsli,
        jenisLaporan: jenisLaporanEnum,
        tanggalLaporan: new Date(input.tanggalLaporan),
        periodeKe: periodeAngka,
        realisasiBobotPersen: input.progresRealisasiPersen,
        deviasiBobotPersen: deviasiPersen,
        jumlahTenagaKerja: tenagaKerjaDariSpesifik,
        uraianPekerjaan: input.ringkasanPekerjaan,
        kendalaLapangan: input.kendalaDanSolusi ?? null,
        rencanaTindakLanjut: rencanaTindakLanjutDariSpesifik,
        statusVerifikasi: 'TERKIRIM' as StatusVerifikasiPrisma,
        pelaporUserId: input.pelaporUserId,
        publicChainId: laporanPublicChainId,
        prevChainHash,
        chainHash: rantaiLaporan.chainHash,
      };

      if (db.dokumentasiPekerjaan && adalahUuidValid(input.pelaporUserId)) {
        dataCreateLaporan.dokumentasi = {
          create: dokumentasiDenganRantai.map((d) => ({
            paketId: d.paketId,
            judulDokumentasi: d.judulDokumentasi,
            keteranganFoto: d.keteranganFoto,
            koordinatLokasi: d.koordinatLokasi,
            filePathAman: d.filePathAman,
            mimeType: d.mimeType,
            diunggahOlehId: d.diunggahOlehId,
            publicChainId: d.publicChainId,
            prevChainHash: d.prevChainHash,
            chainHash: d.chainHash,
          })),
        };
      }

            const uuidPatternOultra29 =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const daftarRealisasiItem = Array.isArray(input.detailRealisasiItem)
        ? input.detailRealisasiItem
        : [];
      const itemRealisasiUuidValid = daftarRealisasiItem.filter(
        (it) => typeof it.itemRabId === 'string' && uuidPatternOultra29.test(it.itemRabId.trim()),
      );

      if (db.detailRealisasiItemLaporan && itemRealisasiUuidValid.length > 0) {
        dataCreateLaporan.detailRealisasiItem = {
          create: itemRealisasiUuidValid.map((it) => ({
            itemRabId: it.itemRabId.trim(),
            volumePeriodeIni: Number(it.volumePeriodeIni || 0),
            volumePeriodeLalu: Number(it.volumePeriodeLalu || 0),
            bobotPeriodeIniPersen: Number(it.bobotPeriodeIniPersen || 0),
            bobotPeriodeLaluPersen: Number(it.bobotPeriodeLaluPersen || 0),
            totalVolumeKumulatif: Number(it.totalVolumeKumulatif || 0),
            totalBobotKumulatifPersen: Number(it.totalBobotKumulatifPersen || 0),
            dataPerhitunganTeknis: it.dataPerhitunganTeknis ?? undefined,
          })),
        };
      }

      const laporanTersimpan = await db.laporanProgress.create({
        data: dataCreateLaporan,
        include: { dokumentasi: true, detailRealisasiItem: { include: { itemRab: true } } },
      });

      if (db.paketPekerjaan?.update) {
        await db.paketPekerjaan.update({
          where: { id: paketUuidAsli },
          data: {
            chainHash: hashDokumentasiBerjalan,
          },
        });
      }

      return {
        paket,
        laporan: laporanTersimpan,
        rantaiLaporan,
        laporanChainId: laporanPublicChainId,
        dokumentasiDenganRantai,
        ujungChainHash: hashDokumentasiBerjalan,
      };
    });

    const sinkronSipekak = await pushProgresKeSipekakOultra29({
      sipekakPaketId:
        hasilTransaksi.paket.sipekakPaketId ??
        hasilTransaksi.paket.kodePaketSipekak ??
        hasilTransaksi.paket.id,
      kodeBidang: input.kodeBidang,
      jenisLaporan: input.jenisTemplate,
      nomorLaporan: input.nomorLaporan,
      progresFisikPersen: input.progresRealisasiPersen,
      progresKeuanganPersen: input.progresKeuanganPersen ?? 0,
      catatanProgres: input.ringkasanPekerjaan,
      eReportChainId: hasilTransaksi.laporanChainId,
      eReportChainHash: hasilTransaksi.ujungChainHash,
    });

    return {
      laporan: hasilTransaksi.laporan,
      rantaiIdLaporan: hasilTransaksi.rantaiLaporan,
      jumlahDokumentasi: hasilTransaksi.dokumentasiDenganRantai.length,
      rantaiDokumentasi: hasilTransaksi.dokumentasiDenganRantai.map((d) => ({
        urutan: d.urutan,
        judulFoto: d.judulFoto,
        tahapProgres: d.tahapProgres,
        chainId: d.publicChainId,
      })),
      sinkronisasiSipekak: sinkronSipekak,
      developerId: 'Oultra29' as const,
    };
  }

  public async verifikasiLaporanBerjenjang(input: VerifikasiBerjenjangInput) {
    const db = this.prisma as unknown as Record<string, any>;
    const laporan = await db.laporanProgress.findUnique({
      where: { id: input.laporanId },
      include: { paket: true },
    });

    if (!laporan) {
      throw new Error(`Laporan dengan ID '${input.laporanId}' tidak ditemukan.`);
    }

    // Tahap 3-8: Verifikasi/ubah/TTD Konsultan, penerusan ke Pembantu PPTK/Pengawas Lapangan, TTE PPTK & TTE PPK Mengetahui (Oultra29)
    const roleUpper = input.verifikatorRole.toUpperCase();
    const isPenyedia =
      roleUpper.includes('PENYEDIA') ||
      roleUpper.includes('KONTRAKTOR') ||
      roleUpper.includes('PELAKSANA') ||
      String(input.tahapAlur ?? '').includes('PENYEDIA') ||
      input.tahapAlur === 'PELAKSANA_LAPANGAN';
    const isKonsultan =
      !isPenyedia &&
      (roleUpper.includes('KONSULTAN') || input.tahapAlur === 'KONSULTAN_PENGAWAS');
    const isPpk = roleUpper.includes('PPK') || input.tahapAlur === 'PPK_MENGETAHUI';
    const isPembantuAtauPengawasLapangan =
      roleUpper.includes('PEMBANTU') ||
      roleUpper.includes('PENGAWAS') ||
      input.tahapAlur === 'PEMBANTU_PPTK_PENGAWAS_LAPANGAN';

    const statusPrisma: StatusVerifikasiPrisma =
      input.statusVerifikasi === 'REVISI'
        ? 'PERLU_PERBAIKAN'
        : isPpk
          ? 'DISETUJUI_PPK'
          : isPenyedia
            ? 'TERKIRIM'
            : 'DITINJAU_PPTK';

    const spesifikasiLama =
      laporan.dataTemplateSpesifik && typeof laporan.dataTemplateSpesifik === 'object'
        ? (laporan.dataTemplateSpesifik as Record<string, unknown>)
        : {};
    const ttePenyediaAktif = Boolean(isPenyedia && input.statusVerifikasi === "DISETUJUI");
      const dataUpdate: Record<string, unknown> = {
      statusVerifikasi: statusPrisma,
      ...(ttePenyediaAktif
        ? {
            dataTemplateSpesifik: {
              ...spesifikasiLama,
              ttePenyediaJasa: {
                signed: true,
                signedByUserId: input.verifikatorUserId,
                signedByRole: input.verifikatorRole,
                signedAt: new Date().toISOString(),
                forwardedTo: 'KONSULTAN_PENGAWAS',
                developerId: 'Oultra29',
              },
            },
          }
        : {}),
    };
    if (typeof input.uraianPekerjaan === 'string' && input.uraianPekerjaan.trim().length > 0) {
      dataUpdate.uraianPekerjaan = input.uraianPekerjaan.trim();
    }
    if (input.kendalaLapangan !== undefined) {
      dataUpdate.kendalaLapangan = input.kendalaLapangan;
    }
    if (input.rencanaTindakLanjut !== undefined) {
      dataUpdate.rencanaTindakLanjut = input.rencanaTindakLanjut;
    }
    if (input.jumlahTenagaKerja !== undefined) {
      dataUpdate.jumlahTenagaKerja = input.jumlahTenagaKerja;
    }

    const tandaTanganAktif = isKonsultan
      ? Boolean(input.tandaTanganKonsultan ?? input.statusVerifikasi === 'DISETUJUI')
      : Boolean(input.tandaTanganKonsultan);
    const ttePptkAktif = Boolean(
      input.ttePptk ?? (!isKonsultan && !isPpk && !isPembantuAtauPengawasLapangan && input.statusVerifikasi === 'DISETUJUI'),
    );
    const ttePpkAktif = Boolean(
      input.ttePpkMengetahui ?? (isPpk && input.statusVerifikasi === 'DISETUJUI'),
    );
    const tahapBerikutnya =
      input.statusVerifikasi === 'REVISI'
        ? 'PENYEDIA_JASA_PERBAIKAN_TAHAP_4'
        : isPenyedia
          ? 'KONSULTAN_PENGAWAS_PEMERIKSAAN_VERIFIKASI_TTE'
          : isKonsultan
            ? (() => {
                const jenisUpper = String(laporan.jenisLaporan ?? '').toUpperCase();
                const templateSpecUpper = JSON.stringify(spesifikasiLama).toUpperCase();
                if (
                  jenisUpper === 'BULANAN' ||
                  templateSpecUpper.includes('TIME_SCHEDULE') ||
                  templateSpecUpper.includes('PERKEMBANGAN_KEGIATAN')
                ) {
                  return 'PPK_MENGETAHUI_TTE_TAHAP_8';
                }
                if (jenisUpper === 'MINGGUAN_BOBOT') {
                  return 'PPTK_CHECKING_TTE_TAHAP_6_7';
                }
                return 'PEMBANTU_PPTK_PENGAWAS_LAPANGAN_TAHAP_5';
              })()
            : isPembantuAtauPengawasLapangan
              ? 'PPTK_CHECKING_TTE_TAHAP_6_7'
              : !isPpk
                ? 'PPK_MENGETAHUI_TTE_TAHAP_8'
                : 'SELESAI_TTE_PPK_MENGETAHUI';

    const rantaiVerifikasi = buatNodeRantaiKuatOultra29({
      scopeKode: `${input.kodeBidang}-VER-${input.verifikatorRole}`,
      entitasTipe: 'VERIFIKASI_LAPORAN',
      entityId: input.laporanId,
      prevChainHash: laporan.chainHash ?? 'GENESIS-OULTRA29',
      payloadRingkas: `STATUS:${statusPrisma}|TAHAP:${tahapBerikutnya}|VERIFIKATOR:${input.verifikatorUserId}|TTE_PENYEDIA:${ttePenyediaAktif}|TTD_KONSULTAN:${tandaTanganAktif}|TTE_PPTK:${ttePptkAktif}|TTE_PPK:${ttePpkAktif}|CATATAN:${input.catatanVerifikator ?? '-'}`,
    });

    dataUpdate.chainHash = rantaiVerifikasi.chainHash;

    const updated = await db.laporanProgress.update({
      where: { id: input.laporanId },
      data: dataUpdate,
    });

    return {
      laporan: updated,
      catatanVerifikator: input.catatanVerifikator ?? null,
      rantaiVerifikasi,
      developerId: 'Oultra29' as const,
    };
  }

  public async daftarPaketPekerjaan(kodeBidang?: string) {
    const db = this.prisma as unknown as Record<string, any>;
    if (!db.paketPekerjaan?.findMany) {
      return [];
    }

    const rows = await db.paketPekerjaan.findMany({
      include: { bidang: true },
      orderBy: { createdAt: 'desc' },
    });

    const targetBidang = kodeBidang?.trim().toUpperCase();

    return rows
      .map((pkt: Record<string, any>) => ({
        id: String(pkt.id),
        kodePaket: String(pkt.kodePaket ?? pkt.kode_paket ?? pkt.id),
        namaPaket: String(
          pkt.namaPaket ?? pkt.nama_paket ?? pkt.uraianPaket ?? '',
        ),
        kodeBidang: ekstrakKodeBidangPaket(pkt),
        sipekakPaketId: pkt.sipekakPaketId ?? pkt.kodePaketSipekak ?? null,
        chainHash: pkt.chainHash ?? null,
      }))
      .filter((item: { kodeBidang: string }) =>
        targetBidang ? item.kodeBidang === targetBidang : true,
      );
  }

  public async daftarLaporan(filter: FilterDaftarLaporanInput = {}) {
    const db = this.prisma as unknown as Record<string, any>;
    if (!db.laporanProgress?.findMany) {
      return [];
    }

    const where: Record<string, unknown> = {};
    if (filter.statusVerifikasi) {
      where.statusVerifikasi = filter.statusVerifikasi;
    }

    if (filter.paketId && filter.paketId.trim()) {
      const paketRef = filter.paketId.trim();
      if (adalahUuidValid(paketRef)) {
        where.paketId = paketRef;
      } else {
        const paket = await this.cariPaketPekerjaan(db, paketRef);
        if (!paket) return [];
        where.paketId = String(paket.id);
      }
    }

    const rows = await db.laporanProgress.findMany({
      where,
      include: {
        ...(db.dokumentasiPekerjaan ? { dokumentasi: true } : {}),
        paket: {
          include: { bidang: true },
        },
      },
      orderBy: { tanggalLaporan: 'desc' },
    });

    const targetBidang = filter.kodeBidang?.trim().toUpperCase();

    return rows
      .map((lap: Record<string, any>) => ({
        ...lap,
        kodeBidang: ekstrakKodeBidangPaket(lap.paket),
        dokumentasi: Array.isArray(lap.dokumentasi) ? lap.dokumentasi : [],
      }))
      .filter((item: { kodeBidang: string }) =>
        targetBidang ? item.kodeBidang === targetBidang : true,
      );
  }

  public async daftarLaporanPerPaket(paketId: string) {
    return this.daftarLaporan({ paketId });
  }
}

