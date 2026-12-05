// File: frontend/src/composables/useVerifikasiKartuLaporanItemOultra29.ts
// Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun
import { computed, ref } from "vue";
import type { ItemDokumentasiOultra29 } from "./useFormLaporanOultra29";
import type { MetadataKontrakOultra29 } from "../components/laporan/laporanSharedOultra29";
import type {
  ItemDokumentasiLaporan,
  ItemLaporanVerifikasi,
} from "./useVerifikasiPptkOultra29";

export interface PropsVerifikasiKartuLaporanItemOultra29 {
  lap: ItemLaporanVerifikasi;
  catatan: string;
  bisaMemverifikasi: boolean;
  peranVerifikator: string;
  verifyingId: string;
  labelTombolSetuju: string;
  formatTanggal: (tgl: string) => string;
  resolveUrlFoto: (dok: ItemDokumentasiLaporan) => string;
  badgeStatusClass: (status: string) => string;
  labelStatusVerifikasi: (status: string) => string;
}

export function useVerifikasiKartuLaporanItemOultra29(
  props: PropsVerifikasiKartuLaporanItemOultra29,
) {
  const tampilkanFormatKontraktor = ref(true);

  const lapAny = computed(() => props.lap as Record<string, any>);
  const paketAny = computed(() => (props.lap.paket || {}) as Record<string, any>);
  const spesifikAny = computed<Record<string, any>>(() => {
    const raw = lapAny.value.dataTemplateSpesifik || lapAny.value.spesifikasi || null;
    if (!raw) return {};
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch {
        return {};
      }
    }
    return typeof raw === "object" ? raw : {};
  });

  const lokasiPaket = computed(
    () =>
      paketAny.value.lokasiPekerjaan ||
      paketAny.value.lokasi ||
      (spesifikAny.value.lokasiKegiatan || lapAny.value.lokasiKegiatan) ||
      lapAny.value.lokasi ||
      paketAny.value.kodePaket ||
      "",
  );

  const formKontraktor = computed(() => ({
    jenisTemplate: props.lap.jenisLaporan || "LAPORAN_HARIAN",
    nomorLaporan: (spesifikAny.value.nomorLaporan || lapAny.value.nomorLaporan || props.lap.id),
    tanggalLaporan: props.lap.tanggalLaporan,
    paketId: props.lap.paketId,
    namaPaket: props.lap.paket?.namaPaket || `Paket ID: ${props.lap.paketId}`,
    lokasiKegiatan: lokasiPaket.value,
    latitude: (spesifikAny.value.latitude ?? lapAny.value.latitude ?? null),
    longitude: (spesifikAny.value.longitude ?? lapAny.value.longitude ?? null),
    progresFisik: Number(props.lap.realisasiBobotPersen ?? 0),
    realisasiKeuanganPersen: Number((spesifikAny.value.realisasiKeuanganPersen ?? lapAny.value.realisasiKeuanganPersen ?? 0)),
    tenagaKerjaPria: Number(props.lap.jumlahTenagaKerja ?? 0),
    tenagaKerjaWanita: Number((spesifikAny.value.tenagaKerjaWanita ?? lapAny.value.tenagaKerjaWanita ?? 0)),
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
    judulResmi:
      props.lap.jenisLaporan === "LAPORAN_HARIAN"
        ? "LAPORAN HARIAN"
        : props.lap.jenisLaporan === "LAPORAN_BULANAN"
          ? "LAPORAN BULANAN"
          : props.lap.jenisLaporan === "LAPORAN_MINGGUAN_TENAGA_KERJA"
            ? "LAPORAN MINGGUAN TENAGA KERJA, BAHAN & PERALATAN"
            : props.lap.jenisLaporan || "LAPORAN KEMAJUAN PEKERJAAN",
    kodeDokumen: props.lap.paket?.kodePaket || props.lap.id.slice(0, 8),
  }));

  const metadataKontrakFormat = computed<MetadataKontrakOultra29>(() => ({
    namaKegiatan:
      paketAny.value.namaKegiatan ||
      paketAny.value.namaPaket ||
      props.lap.paket?.namaPaket ||
      "",
    namaPekerjaan:
      props.lap.paket?.namaPaket ||
      paketAny.value.namaPekerjaan ||
      "",
    lokasiPekerjaan: lokasiPaket.value,
    namaPenyediaJasa:
      paketAny.value.namaPenyediaJasa ||
      lapAny.value.namaPenyediaJasa ||
      (spesifikAny.value.pelapor?.namaLengkap || spesifikAny.value.namaPelapor || lapAny.value.namaPelapor) ||
      "Penyedia Jasa",
    namaKonsultanPengawas:
      paketAny.value.namaKonsultanPengawas ||
      lapAny.value.namaKonsultanPengawas ||
      "Konsultan Pengawas",
    namaPembantuPptk:
      paketAny.value.namaPembantuPptk ||
      lapAny.value.namaPembantuPptk ||
      "",
    nipPembantuPptk:
      paketAny.value.nipPembantuPptk ||
      lapAny.value.nipPembantuPptk ||
      "",
  } as unknown as MetadataKontrakOultra29));

  const dokumentasiFormat = computed<ItemDokumentasiOultra29[]>(() =>
    (props.lap.dokumentasi || []).map((dok, idx) => ({
      id: dok.id || `dok-${idx}`,
      idLokal: dok.id || `dok-${idx}`,
      judul: dok.judulDokumentasi || dok.judulFoto || `Dokumentasi #${idx + 1}`,
      judulFoto: dok.judulFoto || dok.judulDokumentasi || `Dokumentasi #${idx + 1}`,
      keterangan: dok.keteranganFoto || "",
      koordinat: dok.koordinatLokasi || "",
      tahapProgres: "",
      persentaseSaatFoto: Number(props.lap.realisasiBobotPersen ?? 0),
      urlFile: dok.urlFile || dok.filePathAman || "",
      publicChainId: dok.publicChainId,
      chainHash: dok.chainHash,
    })) as unknown as ItemDokumentasiOultra29[],
  );

  const detailHarianFormat = computed(() => {
    const existingTenaga = Array.isArray((spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.tenagaKerja)
      ? (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian).tenagaKerja
      : [];
    const jumlahNaker = Number(props.lap.jumlahTenagaKerja ?? 0);
    const tenagaKerja =
      existingTenaga.length > 0
        ? existingTenaga
        : jumlahNaker > 0
          ? [
              {
                keahlian: "Tenaga Kerja Lapangan",
                jumlah: jumlahNaker,
              },
            ]
          : [
              {
                keahlian: "Tenaga Kerja Lapangan",
                jumlah: 0,
              },
            ];

    return {
      catatanHariIni:
        (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.catatanHariIni ||
        props.lap.kendalaLapangan ||
        props.lap.rencanaTindakLanjut ||
        props.lap.tanggalLaporan,
      jamMulai: (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.jamMulai || "08:00",
      jamSelesai: (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.jamSelesai || "16:00",
      cuaca: (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.cuaca || "Cerah / Berawan",
      peralatanKerja:
        (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.peralatanKerja ||
        "- Peralatan Tukang Lengkap",
      tenagaKerja,
      bahanBangunan: Array.isArray((spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.bahanBangunan)
        ? (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian).bahanBangunan
        : [],
      namaInspektor:
        (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.namaInspektor ||
        props.peranVerifikator ||
        "Konsultan Pengawas",
      namaPelaksanaLapangan:
        (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.namaPelaksanaLapangan ||
        (spesifikAny.value.pelapor?.namaLengkap || spesifikAny.value.namaPelapor || lapAny.value.namaPelapor) ||
        "Pelaksana Lapangan",
      pengawasLapangan:
        (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.pengawasLapangan ||
        (spesifikAny.value.pelapor?.namaLengkap || spesifikAny.value.namaPelapor || lapAny.value.namaPelapor) ||
        "Pengawas Lapangan",
      namaPembantuPptk:
        (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.namaPembantuPptk ||
        paketAny.value.namaPembantuPptk ||
        "",
      nipPembantuPptk:
        (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.nipPembantuPptk ||
        paketAny.value.nipPembantuPptk ||
        "",
    };
  });

  const dataBulananFormat = computed(() => {
    const existing = (spesifikAny.value.dataBulanan || lapAny.value.dataBulanan || lapAny.value.detailBulanan || null);
    if (existing && Array.isArray(existing.items) && existing.items.length > 0) {
      return existing;
    }

    const realisasi = Number(props.lap.realisasiBobotPersen ?? 0);
    const rawLines = String(props.lap.uraianPekerjaan || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsedItems =
      rawLines.length > 0
        ? rawLines.map((line, idx) => {
            const share = Number((100 / rawLines.length).toFixed(2));
            return {
              nomorUrut: idx + 1,
              kategoriDivisi: "I. PEKERJAAN UTAMA",
              uraianPekerjaan: line,
              volumeJenisPekerjaan: "-",
              nilaiBobotPersen: share,
              tahapPenyelesaianPersen: realisasi,
            };
          })
        : [
            {
              nomorUrut: 1,
              kategoriDivisi: "I. PEKERJAAN UTAMA",
              uraianPekerjaan:
                props.lap.paket?.namaPaket || `Kemajuan Pekerjaan (${props.lap.jenisLaporan})`,
              volumeJenisPekerjaan: "-",
              nilaiBobotPersen: 100,
              tahapPenyelesaianPersen: realisasi,
            },
          ];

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

  function resolveUrlGambarFormat(urlFile: string): string {
    const cocok = (props.lap.dokumentasi || []).find(
      (d) => (d.urlFile || d.filePathAman || "") === urlFile,
    );
    return cocok ? props.resolveUrlFoto(cocok) : urlFile;
  }

  return {
    tampilkanFormatKontraktor,
    formKontraktor,
    infoBidangFormat,
    infoTemplateFormat,
    metadataKontrakFormat,
    dokumentasiFormat,
    detailHarianFormat,
    dataBulananFormat,
    resolveUrlGambarFormat,
  };
}