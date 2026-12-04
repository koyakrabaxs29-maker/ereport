// File: frontend/src/composables/usePrintLaporanOultra29.ts | Developer ID: Oultra29
import { onBeforeUnmount, watch, type Ref } from "vue";

const STYLE_ID_OULTRA29 = "ereport-page-orientation-oultra29";

const namaHariIdOultra29 = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const namaBulanIdOultra29 = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const formatCatatanHariIniOultra29 = (nilai?: string | null): string => {
  const teks = (nilai || "").trim();
  if (!teks) return "-";
  const matchIso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(teks);
  if (matchIso) {
    const tahun = Number(matchIso[1]);
    const bulanIdx = Number(matchIso[2]) - 1;
    const tanggal = Number(matchIso[3]);
    const dt = new Date(Date.UTC(tahun, bulanIdx, tanggal));
    if (
      !Number.isNaN(dt.getTime()) &&
      dt.getUTCFullYear() === tahun &&
      dt.getUTCMonth() === bulanIdx &&
      dt.getUTCDate() === tanggal
    ) {
      const hari = namaHariIdOultra29[dt.getUTCDay()];
      const tglPad = String(tanggal).padStart(2, "0");
      const bulan = namaBulanIdOultra29[bulanIdx] || matchIso[2];
      return `${hari}, ${tglPad} ${bulan} ${tahun}`;
    }
  }
  return teks;
};

export const cetakDokumenLaporanOultra29 = () => {
  if (typeof window !== "undefined") window.print();
};

export const sinkronOrientasiCetakOultra29 = (landscape: boolean) => {
  if (typeof document === "undefined") return;
  let styleEl = document.getElementById(
    STYLE_ID_OULTRA29,
  ) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = STYLE_ID_OULTRA29;
    document.head.appendChild(styleEl);
  }
  const pageSize = landscape ? "13in 8.5in" : "8.5in 13in";
  styleEl.textContent = `
    @media print {
      @page {
        size: ${pageSize};
        margin: 2cm 1.5cm 2cm 1.5cm;
      }
      body * { visibility: hidden !important; }
      #dokumen-cetak-laporan-oultra29,
      #dokumen-cetak-laporan-oultra29 * { visibility: visible !important; }
      #dokumen-cetak-laporan-oultra29 .print\\:hidden {
        display: none !important;
        visibility: hidden !important;
      }
      #dokumen-cetak-laporan-oultra29 {
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
      }
      thead { display: table-header-group; }
      tfoot { display: table-row-group; }
      tr, .avoid-page-break { break-inside: avoid; page-break-inside: avoid; }
    }
  `;
};

export function usePrintLaporanOultra29(isTimeSchedule: Ref<boolean>) {
  watch(isTimeSchedule, (val) => sinkronOrientasiCetakOultra29(val), {
    immediate: true,
  });
  onBeforeUnmount(() => document.getElementById(STYLE_ID_OULTRA29)?.remove());

  return {
    cetakDokumenLaporan: cetakDokumenLaporanOultra29,
    formatCatatanHariIniOultra29,
  };
}