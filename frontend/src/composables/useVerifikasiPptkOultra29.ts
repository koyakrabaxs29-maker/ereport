// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Composable Verifikasi Berjenjang PPTK / PPK
// ============================================================================

import { computed, reactive, ref } from "vue";

export const DEVELOPER_ID_OULTRA29 = "Oultra29";

export interface ItemDokumentasiLaporan {
  id?: string;
  judulDokumentasi?: string;
  judulFoto?: string;
  keteranganFoto?: string | null;
  koordinatLokasi?: string | null;
  filePathAman?: string;
  urlFile?: string;
  publicChainId?: string;
  chainHash?: string;
}

export interface ItemLaporanVerifikasi {
  id: string;
  paketId: string;
  kodeBidang?: string;
  jenisLaporan: string;
  tanggalLaporan: string;
  periodeKe?: number | null;
  realisasiBobotPersen: number;
  deviasiBobotPersen: number;
  jumlahTenagaKerja?: number | null;
  uraianPekerjaan: string;
  kendalaLapangan?: string | null;
  nomorLaporan?: string;
  lokasiKegiatan?: string;
  latitude?: number | null;
  longitude?: number | null;
  realisasiKeuanganPersen?: number;
  tenagaKerjaWanita?: number;
  namaPelapor?: string;
  detailLaporanHarian?: Record<string, any> | null;
  dataBulanan?: Record<string, any> | null;
  dataTimeSchedule?: Record<string, any> | null;
  metadataKontrak?: Record<string, any> | null;
  dataTemplateSpesifik?: Record<string, any> | null;
  rencanaTindakLanjut?: string | null;
  statusVerifikasi:
    | "TERKIRIM"
    | "DITINJAU_PPTK"
    | "DISETUJUI_PPK"
    | "PERLU_PERBAIKAN"
    | string;
  publicChainId?: string;
  chainHash?: string;
  paket?: {
    id?: string;
    kodePaket?: string;
    namaPaket?: string;
  };
  dokumentasi?: ItemDokumentasiLaporan[];
}

export interface VerifikasiPropsOultra29 {
  daftarLaporan: ItemLaporanVerifikasi[];
  kodeBidangAktif?: string;
  peranVerifikator?: string;
  namaVerifikator?: string;
  apiBaseUrl?: string;
  loading?: boolean;
  verifyingId?: string;
  errorMessage?: string;
  successMessage?: string;
}

export function useVerifikasiPptkOultra29(
  props: Readonly<Required<VerifikasiPropsOultra29>>,
  onKirimVerifikasi: (payload: {
    laporanId: string;
    kodeBidang: string;
    statusVerifikasi: "DISETUJUI" | "REVISI";
    catatanVerifikator: string;
  }) => void,
) {
  const filterStatus = ref<"SEMUA" | "MENUNGGU" | "DISETUJUI" | "REVISI">(
    "SEMUA",
  );
  const catatanPerLaporan = reactive<Record<string, string>>({});
  const fotoPreviewUrl = ref<string>("");
  const fotoPreviewJudul = ref<string>("");

  const isPenyediaJasa = computed(() => {
    const role = String(props.peranVerifikator || "").toUpperCase();
    return ["PENYEDIA", "KONTRAKTOR", "PELAKSANA"].some((r) => role.includes(r));
  });

  const bisaMemverifikasi = computed(() => {
    if (isPenyediaJasa.value) return true;
    const role = String(props.peranVerifikator || "").toUpperCase();
    return ["KONSULTAN", "PENGAWAS", "PEMBANTU", "PPTK", "PPK", "KPA", "PA", "ADMIN"].some((r) =>
      role.includes(r),
    );
  });

  // Alur TTE Berjenjang Laporan Harian (Oultra29):
  // Penyedia Jasa: Pengawas Lapangan -> Pelaksana Lapangan -> Direktur Penyedia Jasa
  // Konsultan Pengawas: Inspector -> Supervisi Engineering -> Direktur Konsultan Pengawas (jika tidak ada revisi)
  function targetPejabatSetelahKonsultan(jenisLaporan: string): string {
    const jenis = String(jenisLaporan || "").toUpperCase();
    if (jenis.includes("BULANAN") || jenis.includes("SCHEDULE") || jenis.includes("PERKEMBANGAN")) {
      return "PPK (Diketahui)";
    }
    if (jenis.includes("MINGGUAN") && (jenis.includes("BOBOT") || jenis.includes("KEMAJUAN") || jenis.includes("PROGRES"))) {
      return "PPTK (Disetujui)";
    }
    if (jenis.includes("MINGGUAN") && (jenis.includes("NAKER") || jenis.includes("TENAGA"))) {
      return "Pembantu PPTK (Disetujui)";
    }
    return "Pembantu PPTK (Disetujui)";
  }

  const labelTombolSetuju = computed(() => {
    if (isPenyediaJasa.value) {
      return "TTE & Kirim ke Konsultan Pengawas (Penyedia Jasa)";
    }
    const role = String(props.peranVerifikator || "").toUpperCase();
    if (role.includes("DIREKTUR") && role.includes("KONSULTAN")) {
      return "TTE Konsultan & Kirim ke Pembantu PPTK";
    }
    if (role.includes("SUPERVISI")) {
      return "TTE Konsultan & Kirim ke Pembantu PPTK (Supervisi)";
    }
    if (role.includes("INSPECTOR") || role.includes("INSPEKTOR")) {
      return "TTE Konsultan & Kirim ke Pembantu PPTK (Inspector)";
    }
    if (role.includes("KONSULTAN")) {
      return "TTE Konsultan Pengawas & Kirim ke Pembantu PPTK";
    }
    if (role.includes("PPK")) return "TTE & Pengesahan Final (PPK)";
    if (role.includes("PEMBANTU") || role.includes("PENGAWAS")) {
      return "Verifikasi Pembantu PPTK & Teruskan ke PPTK";
    }
    if (role.includes("PPTK")) {
      return "TTE PPTK & Teruskan ke PPK";
    }
    return "TTE & Teruskan ke Pembantu PPTK → PPTK → PPK";
  });

  const laporanTersaring = computed(() => {
    return props.daftarLaporan.filter((lap) => {
      if (filterStatus.value === "SEMUA") return true;
      if (filterStatus.value === "MENUNGGU") {
        return lap.statusVerifikasi === "TERKIRIM";
      }
      if (filterStatus.value === "DISETUJUI") {
        return ["DITINJAU_PPTK", "DISETUJUI_PPK"].includes(
          lap.statusVerifikasi,
        );
      }
      if (filterStatus.value === "REVISI") {
        return lap.statusVerifikasi === "PERLU_PERBAIKAN";
      }
      return true;
    });
  });

  function formatTanggal(tglStr: string): string {
    if (!tglStr) return "-";
    const d = new Date(tglStr);
    if (Number.isNaN(d.getTime())) return tglStr;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function resolveUrlFoto(dok: ItemDokumentasiLaporan): string {
    const raw = dok.filePathAman || dok.urlFile || "";
    if (!raw) return "";
    if (
      raw.startsWith("http://") ||
      raw.startsWith("https://") ||
      raw.startsWith("data:")
    ) {
      return raw;
    }
    const base = props.apiBaseUrl.replace(/\/+$/, "");
    return `${base}${raw.startsWith("/") ? raw : `/${raw}`}`;
  }

  function badgeStatusClass(status: string): string {
    switch (status) {
      case "DISETUJUI_PPK":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "DITINJAU_PPTK":
        return "bg-sky-100 text-sky-800 border-sky-300";
      case "PERLU_PERBAIKAN":
        return "bg-rose-100 text-rose-800 border-rose-300";
      default:
        return "bg-amber-100 text-amber-800 border-amber-300";
    }
  }

  function labelStatusVerifikasi(status: string): string {
    switch (status) {
      case "DISETUJUI_PPK":
        return "Selesai — TTE Final PPK";
      case "DITINJAU_PPTK":
        return "Dalam Alur Konsultan → Pembantu PPTK → PPTK → PPK";
      case "PERLU_PERBAIKAN":
        return "Kembali ke Kontraktor (Perbaikan → Konsultan Pengawas → Pembantu PPTK → PPTK → PPK)";
      case "TERKIRIM":
        return "Tahap Konsultan Pengawas (Kembali ke Kontraktor / Kirim ke Pembantu PPTK → PPTK → PPK)";
      default:
        return status;
    }
  }

  function kirimAksiVerifikasi(
    laporan: ItemLaporanVerifikasi,
    statusVerifikasi: "DISETUJUI" | "REVISI",
  ) {
    const catatan = (catatanPerLaporan[laporan.id] || "").trim();
    if (statusVerifikasi === "REVISI" && !catatan) {
      catatanPerLaporan[laporan.id] =
        "Mohon lengkapi bukti dokumentasi lapangan dan bobot realisasi.";
    }
    onKirimVerifikasi({
      laporanId: laporan.id,
      kodeBidang: String(
        laporan.kodeBidang || props.kodeBidangAktif || "SDA",
      ).toUpperCase(),
      statusVerifikasi,
      catatanVerifikator:
        (catatanPerLaporan[laporan.id] || "").trim() ||
        (statusVerifikasi === "DISETUJUI"
          ? `Diverifikasi & disetujui oleh ${props.peranVerifikator} (${props.namaVerifikator}) - ${DEVELOPER_ID_OULTRA29}`
          : "Dikembalikan ke Kontraktor untuk perbaikan (selanjutnya: Konsultan Pengawas → Pembantu PPTK → PPTK → PPK)."),
    });
  }

  function bukaPreviewFoto(dok: ItemDokumentasiLaporan) {
    const url = resolveUrlFoto(dok);
    if (!url) return;
    fotoPreviewUrl.value = url;
    fotoPreviewJudul.value =
      dok.judulDokumentasi || dok.judulFoto || "Dokumentasi Lapangan";
  }

  function tutupPreviewFoto() {
    fotoPreviewUrl.value = "";
    fotoPreviewJudul.value = "";
  }

  return {
    filterStatus,
    catatanPerLaporan,
    fotoPreviewUrl,
    fotoPreviewJudul,
    isPenyediaJasa,
    bisaMemverifikasi,
    labelTombolSetuju,
    targetPejabatSetelahKonsultan,
    laporanTersaring,
    formatTanggal,
    resolveUrlFoto,
    badgeStatusClass,
    labelStatusVerifikasi,
    kirimAksiVerifikasi,
    bukaPreviewFoto,
    tutupPreviewFoto,
  };
}
