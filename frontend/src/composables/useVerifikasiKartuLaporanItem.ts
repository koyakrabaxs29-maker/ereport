// File: frontend/src/composables/useVerifikasiKartuLaporanItem.ts
// Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun
import { computed, ref } from "vue";
import type { ItemDokumentasiOultra29 } from "./useFormLaporan";
import type { MetadataKontrakOultra29 } from "../components/laporan/laporanShared";
import type { ItemDokumentasiLaporan, ItemLaporanVerifikasi } from "./useVerifikasiPptk";

export interface PropsVerifikasiKartuLaporanItemOultra29 {
  lap: ItemLaporanVerifikasi; catatan: string; bisaMemverifikasi: boolean;
  peranVerifikator: string; verifyingId: string; labelTombolSetuju: string;
  formatTanggal: (tgl: string) => string; resolveUrlFoto: (dok: ItemDokumentasiLaporan) => string;
  badgeStatusClass: (status: string) => string; labelStatusVerifikasi: (status: string) => string;
}

function normalisasiJenisLaporanOultra29(rawJenis?: string): string {
  const j = String(rawJenis || "").trim().toUpperCase();
  if (j === "HARIAN" || j === "LAPORAN_HARIAN") return "LAPORAN_HARIAN";
  if (j === "BULANAN" || j === "LAPORAN_BULANAN") return "LAPORAN_BULANAN";
  if (j === "TIME_SCHEDULE" || j === "KURVA_S" || j === "JADWAL_WAKTU") return "TIME_SCHEDULE";
  if (j === "MINGGUAN_NAKER" || j === "LAPORAN_MINGGUAN_TENAGA_KERJA" || j === "TENAGA_KERJA") {
    return "LAPORAN_MINGGUAN_TENAGA_KERJA";
  }
  if (j === "MINGGUAN_BOBOT" || j === "LAPORAN_MINGGUAN" || j === "MINGGUAN") {
    return "LAPORAN_MINGGUAN";
  }
  return j || "LAPORAN_MINGGUAN";
}

function judulResmiLaporanOultra29(rawJenis?: string): string {
  const kode = normalisasiJenisLaporanOultra29(rawJenis);
  if (kode === "LAPORAN_HARIAN") return "LAPORAN HARIAN";
  if (kode === "LAPORAN_BULANAN") return "LAPORAN BULANAN";
  if (kode === "TIME_SCHEDULE") return "TIME SCHEDULE";
  if (kode === "LAPORAN_MINGGUAN_TENAGA_KERJA") {
    return "LAPORAN MINGGUAN TENAGA KERJA, BAHAN & PERALATAN";
  }
  return "LAPORAN MINGGUAN KEMAJUAN PEKERJAAN";
}

export function useVerifikasiKartuLaporanItem(props: PropsVerifikasiKartuLaporanItemOultra29) {
  const tampilkanFormatKontraktor = ref(true);
  const lapAny = computed(() => props.lap as Record<string, any>);
  const paketAny = computed(() => (props.lap.paket || {}) as Record<string, any>);
  const spesifikAny = computed<Record<string, any>>(() => {
    const raw = lapAny.value.dataTemplateSpesifik || lapAny.value.spesifikasi || null;
    if (!raw) return {};
    if (typeof raw === "string") {
      try { const p = JSON.parse(raw); return p && typeof p === "object" ? p : {}; } catch { return {}; }
    }
    return typeof raw === "object" ? raw : {};
  });
  const lokasiPaket = computed(() =>
    paketAny.value.lokasiPekerjaan || paketAny.value.lokasi ||
    spesifikAny.value.lokasiKegiatan || lapAny.value.lokasiKegiatan ||
    lapAny.value.lokasi || paketAny.value.kodePaket || "",
  );
  const jenisNormal = computed(() =>
    normalisasiJenisLaporanOultra29(props.lap.jenisLaporan || spesifikAny.value.jenisTemplate || lapAny.value.jenisTemplate),
  );
  const judulDokumenResmi = computed(() => judulResmiLaporanOultra29(jenisNormal.value));

  const formKontraktor = computed(() => ({
    jenisTemplate: jenisNormal.value,
    nomorLaporan: spesifikAny.value.nomorLaporan || lapAny.value.nomorLaporan || props.lap.id,
    tanggalLaporan: props.lap.tanggalLaporan, paketId: props.lap.paketId,
    namaPaket: props.lap.paket?.namaPaket || `Paket ID: ${props.lap.paketId}`,
    lokasiKegiatan: lokasiPaket.value,
    latitude: spesifikAny.value.latitude ?? lapAny.value.latitude ?? null,
    longitude: spesifikAny.value.longitude ?? lapAny.value.longitude ?? null,
    progresFisik: Number(props.lap.realisasiBobotPersen ?? 0),
    realisasiKeuanganPersen: Number(spesifikAny.value.realisasiKeuanganPersen ?? lapAny.value.realisasiKeuanganPersen ?? 0),
    tenagaKerjaPria: Number(props.lap.jumlahTenagaKerja ?? 0),
    tenagaKerjaWanita: Number(spesifikAny.value.tenagaKerjaWanita ?? lapAny.value.tenagaKerjaWanita ?? 0),
    uraianPekerjaan: props.lap.uraianPekerjaan || "",
    kendalaDanMitigasi: props.lap.kendalaLapangan || "",
    catatanEvaluasiPptk: props.lap.rencanaTindakLanjut || "",
    statusVerifikasi: props.lap.statusVerifikasi,
  }));

  const infoBidangFormat = computed(() => ({
    nama: `Bidang ${props.lap.kodeBidang || "SDA"}`,
    kepalaBidang: paketAny.value.namaPptk || paketAny.value.namaPembantuPptk || "",
    nipKabid: paketAny.value.nipPptk || paketAny.value.nipPembantuPptk || "",
  }));
  const infoTemplateFormat = computed(() => ({
    judulResmi: judulDokumenResmi.value,
    kodeDokumen: props.lap.paket?.kodePaket || props.lap.id.slice(0, 8),
  }));
  const metadataKontrakFormat = computed<MetadataKontrakOultra29>(() => ({
    namaKegiatan: paketAny.value.namaKegiatan || paketAny.value.namaPaket || props.lap.paket?.namaPaket || "",
    namaPekerjaan: props.lap.paket?.namaPaket || paketAny.value.namaPekerjaan || "",
    lokasiPekerjaan: lokasiPaket.value,
    namaPenyediaJasa: paketAny.value.namaPenyediaJasa || lapAny.value.namaPenyediaJasa ||
      spesifikAny.value.pelapor?.namaLengkap || spesifikAny.value.namaPelapor || lapAny.value.namaPelapor || "Penyedia Jasa",
    namaKonsultanPengawas: paketAny.value.namaKonsultanPengawas || lapAny.value.namaKonsultanPengawas || "Konsultan Pengawas",
    namaPembantuPptk: paketAny.value.namaPembantuPptk || lapAny.value.namaPembantuPptk || "",
    nipPembantuPptk: paketAny.value.nipPembantuPptk || lapAny.value.nipPembantuPptk || "",
  } as unknown as MetadataKontrakOultra29));

  const dokumentasiFormat = computed<ItemDokumentasiOultra29[]>(() =>
    (props.lap.dokumentasi || []).map((dok, idx) => ({
      id: dok.id || `dok-${idx}`, idLokal: dok.id || `dok-${idx}`,
      judul: dok.judulDokumentasi || dok.judulFoto || `Dokumentasi #${idx + 1}`,
      judulFoto: dok.judulFoto || dok.judulDokumentasi || `Dokumentasi #${idx + 1}`,
      keterangan: dok.keteranganFoto || "", koordinat: dok.koordinatLokasi || "",
      tahapProgres: "", persentaseSaatFoto: Number(props.lap.realisasiBobotPersen ?? 0),
      urlFile: dok.urlFile || dok.filePathAman || "",
      publicChainId: dok.publicChainId, chainHash: dok.chainHash,
    })) as unknown as ItemDokumentasiOultra29[],
  );

  const barisRabCetakFormat = computed(() => {
    const sumber = spesifikAny.value.detailRealisasiItem || spesifikAny.value.barisRabCetak ||
      lapAny.value.detailRealisasiItem || lapAny.value.barisRabCetak || [];
    if (Array.isArray(sumber) && sumber.length > 0) return sumber;
    const realisasi = Number(props.lap.realisasiBobotPersen ?? 0);
    const lines = String(props.lap.uraianPekerjaan || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (lines.length === 0) return [];
    const bobotPerBaris = Number((100 / lines.length).toFixed(2));
    return lines.map((uraian, idx) => ({
      kode: `${idx + 1}`, divisi: "I. PEKERJAAN UTAMA", uraian, satuan: "Ls",
      volumeKontrak: 1, hargaSatuan: 0, jumlahHarga: 0, bobotPersen: bobotPerBaris,
      realisasiLaluPersen: 0, realisasiMingguIniPersen: realisasi,
      realisasiSdMingguIniPersen: realisasi, deviasiPersen: Number(props.lap.deviasiBobotPersen ?? 0),
    }));
  });

  const detailTenagaBahanAlatFormat = computed(() => {
    const raw = spesifikAny.value.detailTenagaBahanAlat || lapAny.value.detailTenagaBahanAlat || null;
    if (raw && typeof raw === "object") {
      return {
        daftarTenaga: Array.isArray(raw.daftarTenaga) ? raw.daftarTenaga : [],
        daftarBahanAlat: Array.isArray(raw.daftarBahanAlat) ? raw.daftarBahanAlat : [],
      };
    }
    const jml = Number(props.lap.jumlahTenagaKerja ?? 0);
    return {
      daftarTenaga: jml > 0 ? [{ uraian: "Tenaga Kerja Lapangan", jumlah: jml, satuan: "Orang", keterangan: props.lap.uraianPekerjaan || "-" }] : [],
      daftarBahanAlat: [],
    };
  });

  const detailHarianFormat = computed(() => {
    const h = spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian || {};
    const existingTenaga = Array.isArray(h.tenagaKerja) ? h.tenagaKerja : [];
    const jumlahNaker = Number(props.lap.jumlahTenagaKerja ?? 0);
    const tenagaKerja = existingTenaga.length > 0 ? existingTenaga : [{ keahlian: "Tenaga Kerja Lapangan", jumlah: jumlahNaker }];
    return {
      catatanHariIni: h.catatanHariIni || props.lap.kendalaLapangan || props.lap.rencanaTindakLanjut || props.lap.tanggalLaporan,
      jamMulai: h.jamMulai || "08:00", jamSelesai: h.jamSelesai || "16:00",
      cuaca: h.cuaca || "Cerah / Berawan", peralatanKerja: h.peralatanKerja || "- Peralatan Kerja Lengkap",
      tenagaKerja, bahanBangunan: Array.isArray(h.bahanBangunan) ? h.bahanBangunan : [],
      namaInspektor: h.namaInspektor || props.peranVerifikator || "Konsultan Pengawas",
      namaPelaksanaLapangan: h.namaPelaksanaLapangan || spesifikAny.value.pelapor?.namaLengkap || lapAny.value.namaPelapor || "Pelaksana Lapangan",
      pengawasLapangan: h.pengawasLapangan || spesifikAny.value.pelapor?.namaLengkap || lapAny.value.namaPelapor || "Pengawas Lapangan",
      namaPembantuPptk: h.namaPembantuPptk || paketAny.value.namaPembantuPptk || "",
      nipPembantuPptk: h.nipPembantuPptk || paketAny.value.nipPembantuPptk || "",
    };
  });

  const dataBulananFormat = computed(() => {
    const existing = spesifikAny.value.dataBulanan || lapAny.value.dataBulanan || lapAny.value.detailBulanan || null;
    if (existing && Array.isArray(existing.items) && existing.items.length > 0) return existing;
    const realisasi = Number(props.lap.realisasiBobotPersen ?? 0);
    const rawLines = String(props.lap.uraianPekerjaan || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsedItems = rawLines.length > 0
      ? rawLines.map((line, idx) => ({
          nomorUrut: idx + 1, kategoriDivisi: "I. PEKERJAAN UTAMA", uraianPekerjaan: line,
          volumeJenisPekerjaan: "-", nilaiBobotPersen: Number((100 / rawLines.length).toFixed(2)), tahapPenyelesaianPersen: realisasi,
        }))
      : [{
          nomorUrut: 1, kategoriDivisi: "I. PEKERJAAN UTAMA",
          uraianPekerjaan: props.lap.paket?.namaPaket || `Kemajuan Pekerjaan (${judulDokumenResmi.value})`,
          volumeJenisPekerjaan: "-", nilaiBobotPersen: 100, tahapPenyelesaianPersen: realisasi,
        }];
    const blnKe = Number(props.lap.periodeKe || 1);
    const romawi = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    return {
      ...(existing || {}),
      kegiatan: lokasiPaket.value || paketAny.value.namaKegiatan || "-",
      pekerjaan: props.lap.paket?.namaPaket || paketAny.value.namaPekerjaan || "-",
      instansi: existing?.instansi || "DPUPR Kabupaten Karimun",
      kontraktor: metadataKontrakFormat.value.namaPenyediaJasa || "-",
      bulanKe: existing?.bulanKe || romawi[blnKe - 1] || String(blnKe),
      tanggalPeriodeMulai: existing?.tanggalPeriodeMulai || props.lap.tanggalLaporan || "-",
      tanggalPeriodeSelesai: existing?.tanggalPeriodeSelesai || props.lap.tanggalLaporan || "-",
      items: parsedItems,
    };
  });

  const dataTimeScheduleFormat = computed(() => {
    const existing = spesifikAny.value.dataTimeSchedule || lapAny.value.dataTimeSchedule || null;
    if (existing && typeof existing === "object") return existing;
    return {
      kegiatan: lokasiPaket.value || paketAny.value.namaKegiatan || "-",
      pekerjaan: props.lap.paket?.namaPaket || paketAny.value.namaPekerjaan || "-",
      nomorSpk: paketAny.value.nomorSpkKontrak || paketAny.value.kodePaket || "-",
      rows: barisRabCetakFormat.value,
    };
  });

  function resolveUrlGambarFormat(urlFile: string): string {
    const cocok = (props.lap.dokumentasi || []).find((d) => (d.urlFile || d.filePathAman || "") === urlFile);
    return cocok ? props.resolveUrlFoto(cocok) : urlFile;
  }

  return {
    tampilkanFormatKontraktor, jenisNormal, judulDokumenResmi, formKontraktor,
    infoBidangFormat, infoTemplateFormat, metadataKontrakFormat, dokumentasiFormat,
    barisRabCetakFormat, detailTenagaBahanAlatFormat, detailHarianFormat,
    dataBulananFormat, dataTimeScheduleFormat, resolveUrlGambarFormat,
  };
}