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

export type VerifikasiPropsOultra29 = VerifikasiProps;

export interface VerifikasiProps {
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

export interface PayloadKirimVerifikasi {
  laporanId: string;
  kodeBidang: string;
  statusVerifikasi: "DISETUJUI" | "REVISI";
  catatanVerifikator: string;
  tahapAlur?: string;
  tandaTanganKonsultan?: boolean;
}

export function isDokumenWewenangPembantuPptk(lap: ItemLaporanVerifikasi): boolean {
  const jenis = String(lap?.jenisLaporan || "").toUpperCase();
  const spec =
    lap?.dataTemplateSpesifik && typeof lap.dataTemplateSpesifik === "object"
      ? (lap.dataTemplateSpesifik as Record<string, any>)
      : {};
  const asli = String(spec.jenisTemplateAsli || spec.jenisTemplate || "").toUpperCase();
  return (
    jenis === "HARIAN" ||
    jenis === "MINGGUAN_NAKER" ||
    asli === "LAPORAN_HARIAN" ||
    asli === "LAPORAN_MINGGUAN_TENAGA_KERJA"
  );
}

export function isDokumenBulananAtauTimeScheduleClient(lap: ItemLaporanVerifikasi): boolean {
  const jenis = String(lap?.jenisLaporan || "").toUpperCase();
  const spec =
    lap?.dataTemplateSpesifik && typeof lap.dataTemplateSpesifik === "object"
      ? (lap.dataTemplateSpesifik as Record<string, any>)
      : {};
  const asli = String(spec.jenisTemplateAsli || spec.jenisTemplate || "").toUpperCase();
  return (
    jenis === "BULANAN" ||
    asli === "LAPORAN_BULANAN" ||
    asli === "TIME_SCHEDULE" ||
    asli === "LAPORAN_PENGENDALIAN_EVALUASI"
  );
}

export function isPeranKonsultanPengawas(peran?: string): boolean {
  const role = String(peran || "").toUpperCase();
  return [
    "KONSULTAN_PENGAWAS",
    "KONSULTAN",
    "DIREKTUR_KONSULTAN_PENGAWAS",
    "INSPECTOR",
    "INSPEKTOR",
    "SUPERVISI_ENGINEERING",
    "SUPERVISI",
  ].some((r) => role.includes(r));
}

export function useVerifikasiPptk(
  props: Readonly<VerifikasiProps>,
  onKirimVerifikasi: (payload: PayloadKirimVerifikasi) => void,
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

  const isKonsultanPengawas = computed(() =>
    isPeranKonsultanPengawas(props.peranVerifikator),
  );

  const isPembantuPptk = computed(() => {
    if (isPenyediaJasa.value || isKonsultanPengawas.value) return false;
    const role = String(props.peranVerifikator || "").toUpperCase();
    return role.includes("PEMBANTU") || role.includes("PENGAWAS");
  });

  function bisaMemverifikasiLaporanItem(lap: ItemLaporanVerifikasi): boolean {
    if (!bisaMemverifikasi.value) return false;
    if (isPembantuPptk.value) {
      return isDokumenWewenangPembantuPptk(lap);
    }
    return true;
  }

  const bisaMemverifikasi = computed(() => {
    if (isPenyediaJasa.value || isKonsultanPengawas.value) return true;
    const role = String(props.peranVerifikator || "").toUpperCase();
    return ["PENGAWAS", "PEMBANTU", "PPTK", "PPK", "KPA", "PA", "ADMIN"].some((r) =>
      role.includes(r),
    );
  });

  function targetPejabatSetelahKonsultan(jenisLaporan: string): string {
    const role = String(props.peranVerifikator || "").toUpperCase();
    if (role.includes("PPTK") && !role.includes("PEMBANTU")) {
      return "PPK Mengetahui";
    }
    if (role.includes("PEMBANTU") || role.includes("PENGAWAS")) {
      return "PPTK";
    }
    const j = String(jenisLaporan || "").toUpperCase();
    const kePembantu =
      j === "HARIAN" ||
      j === "MINGGUAN_NAKER" ||
      j === "LAPORAN_HARIAN" ||
      j === "LAPORAN_MINGGUAN_TENAGA_KERJA";
    return kePembantu ? "Pembantu PPTK / Pengawas Lapangan" : "PPTK";
  }

  const labelTombolSetuju = computed(() => {
    if (isPenyediaJasa.value) {
      return filterStatus.value === "REVISI"
        ? "TTE Penyedia & Kirim Ulang (Revisi Selesai)"
        : "TTE Penyedia & Kirim ke Konsultan Pengawas";
    }
    if (isKonsultanPengawas.value) {
      return "TTE Konsultan Pengawas & Teruskan Verifikasi";
    }
    const role = String(props.peranVerifikator || "").toUpperCase();
    if (role.includes("PPK")) return "TTE & Pengesahan Final (PPK Mengetahui)";
    if (role.includes("PEMBANTU") || role.includes("PENGAWAS")) {
      return "Verifikasi Pembantu PPTK & Teruskan ke PPTK";
    }
    if (role.includes("PPTK")) {
      return "TTE PPTK & Teruskan ke PPK Mengetahui";
    }
    return "TTE & Teruskan ke Pembantu PPTK → PPTK → PPK";
  });

  const laporanTersaring = computed(() => {
    return props.daftarLaporan.filter((lap) => {
      const statusUpper = String(lap.statusVerifikasi || "").toUpperCase();
      if (isKonsultanPengawas.value) {
        const sudahDiprosesKonsultan =
          ["DITINJAU_PPTK", "DISETUJUI_PPK", "PERLU_PERBAIKAN"].includes(
            statusUpper,
          ) || Boolean((lap as any).tandaTanganKonsultan);
        if (sudahDiprosesKonsultan) {
          return false;
        }
      }
      if (isPembantuPptk.value && !isDokumenWewenangPembantuPptk(lap)) {
        return false;
      }
      if (filterStatus.value === "SEMUA") return true;
      if (filterStatus.value === "MENUNGGU") {
        return statusUpper === "TERKIRIM";
      }
      if (filterStatus.value === "DISETUJUI") {
        return ["DITINJAU_PPTK", "DISETUJUI_PPK"].includes(statusUpper);
      }
      if (filterStatus.value === "REVISI") {
        return statusUpper === "PERLU_PERBAIKAN";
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
    const base = String(props.apiBaseUrl || "http://127.0.0.1:4000").replace(/\/+$/, "");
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
        return "Selesai — TTE PPK Mengetahui";
      case "DITINJAU_PPTK":
        return "Tahap Lanjutan (Pembantu PPTK / Pengawas Lapangan → PPTK → PPK)";
      case "PERLU_PERBAIKAN":
        return "Kembali ke Penyedia (Revisi → Konsultan Pengawas → Pembantu PPTK → PPTK → PPK)";
      case "TERKIRIM":
        return "Menunggu Verifikasi & TTE Konsultan Pengawas";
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
        "Mohon lengkapi bukti dokumentasi lapangan, volume, dan kesesuaian progres.";
    }

    const catatanFinal =
      (catatanPerLaporan[laporan.id] || "").trim() ||
      (statusVerifikasi === "DISETUJUI"
        ? `Diverifikasi & disetujui oleh ${props.peranVerifikator} (${props.namaVerifikator}) untuk diteruskan ke ${targetPejabatSetelahKonsultan(laporan.jenisLaporan)}.`
        : "Dikembalikan ke Penyedia untuk revisi sebelum diteruskan kembali ke Konsultan Pengawas.");

    onKirimVerifikasi({
      laporanId: laporan.id,
      kodeBidang: String(
        laporan.kodeBidang || props.kodeBidangAktif || "SDA",
      ).toUpperCase(),
      statusVerifikasi,
      catatanVerifikator: catatanFinal,
      ...(isPenyediaJasa.value
        ? {
            tahapAlur: "PENGAWAS_LAPANGAN_PENYEDIA",
            ttePenyediaJasa: statusVerifikasi === "DISETUJUI",
          }
        : {}),
      ...(isKonsultanPengawas.value
        ? {
            tahapAlur: "KONSULTAN_PENGAWAS",
            tandaTanganKonsultan: statusVerifikasi === "DISETUJUI",
          }
        : {}),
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
    isKonsultanPengawas,
    bisaMemverifikasi,
    labelTombolSetuju,
    targetPejabatSetelahKonsultan,
    laporanTersaring,
    formatTanggal,
    resolveUrlFoto,
    badgeStatusClass,
    labelStatusVerifikasi,
    kirimAksiVerifikasi,
    isPembantuPptk,
    bisaMemverifikasiLaporanItem,
    bukaPreviewFoto,
    tutupPreviewFoto,
  };
}