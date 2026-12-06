// File: backend/src/modules/laporan/laporan.service.ts
// Developer ID: Oultra29 — laporan.service.ts (e-Report DPUPR Kabupaten Karimun)
import { prosesVerifikasiLaporanBerjenjang } from "./laporan.verifikasi";
import {
  queryDaftarLaporan,
  queryDaftarLaporanPerPaket,
  queryDaftarPaketPekerjaan,
} from "./laporan.query";
import type { PrismaClient } from '@prisma/client';
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/chain-id.strong';
import { pushProgresKeSipekakOultra29 } from '../sipekak-integration/sipekak-progress-push.service';
import {
  JENIS_TEMPLATE_LAPORAN_OULTRA29,
  type JenisTemplateLaporanOultra29,
  type JenisLaporanPrisma,
  type StatusVerifikasiPrisma,
  type ItemDokumentasiPekerjaanInput,
  type BuatLaporanPekerjaanInput,
  type VerifikasiBerjenjangInput,
  type FilterDaftarLaporanInput,
  mapJenisLaporanPrisma,
  mapScopeTemplateOultra29,
  ekstrakChainIdOultra29,
  adalahUuidValid,
  tebakMimeType,
  ekstrakPeriodeAngka,
  ekstrakKodeBidangPaket,
  tentukanAntreanAwalLaporan,
} from './laporan.helpers';

export {
  JENIS_TEMPLATE_LAPORAN_OULTRA29,
  type JenisTemplateLaporanOultra29,
  type JenisLaporanPrisma,
  type StatusVerifikasiPrisma,
  type ItemDokumentasiPekerjaanInput,
  type BuatLaporanPekerjaanInput,
  type VerifikasiBerjenjangInput,
  type FilterDaftarLaporanInput,
};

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

      const spesifikasiTemplateOultra29: Record<string, unknown> = {
        ...(input.dataTemplateSpesifik || {}),
        jenisTemplateAsli: input.jenisTemplate,
        antreanTujuanAwal: tentukanAntreanAwalLaporan(input.jenisTemplate),
      };
      const tagTemplate = `[TEMPLATE:${String(input.jenisTemplate || jenisLaporanEnum).toUpperCase()}]`;
      const rencanaTindakLanjutAman = rencanaTindakLanjutDariSpesifik
        ? rencanaTindakLanjutDariSpesifik.includes(tagTemplate)
          ? rencanaTindakLanjutDariSpesifik
          : `${rencanaTindakLanjutDariSpesifik} ${tagTemplate}`
        : tagTemplate;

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
        rencanaTindakLanjut: rencanaTindakLanjutAman,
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
        laporan: { ...laporanTersimpan, dataTemplateSpesifik: spesifikasiTemplateOultra29 },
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
    return prosesVerifikasiLaporanBerjenjang(
      input,
      this.prisma as unknown as Record<string, any>,
    );
  }

  public async daftarPaketPekerjaan(kodeBidang?: string) {
    return queryDaftarPaketPekerjaan(kodeBidang, this.prisma as unknown as Record<string, any>);
  }

  public async daftarLaporan(filter: FilterDaftarLaporanInput = {}) {
    return queryDaftarLaporan(
      filter,
      this.prisma as unknown as Record<string, any>,
      (db, ref) => this.cariPaketPekerjaan(db, ref),
    );
  }

  public async daftarLaporanPerPaket(paketId: string) {
    return queryDaftarLaporanPerPaket(
      paketId,
      this.prisma as unknown as Record<string, any>,
      (db, ref) => this.cariPaketPekerjaan(db, ref),
    );
  }
}
