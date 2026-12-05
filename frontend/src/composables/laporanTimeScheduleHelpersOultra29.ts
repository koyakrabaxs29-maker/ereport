// File: frontend/src/composables/laporanTimeScheduleHelpersOultra29.ts
// Developer ID: Oultra29 | Tipe & Helper Kalkulasi Time Schedule DPUPR Karimun
import {
  bulatkan2DesimalOultra29,
  kelompokkanDivisiOultra29,
} from "../components/laporan/laporanSharedOultra29";

export interface BarisTimeScheduleOultra29 {
  uraianPekerjaan: string;
  nilaiBobot: number;
  mingguPersen: number[];
  rencanaMingguPersen?: number[];
  masaPemeliharaan: string;
  pelaksanaanPersen: number;
  kumulatifPersen: number;
  rencanaPersen: number;
  statusCptLambat: string;
}

export interface DataTimeScheduleOultra29 {
  kegiatan: string;
  pekerjaan: string;
  nomorSpk: string;
  masaPemeliharaanDefault: string;
  namaPpk: string;
  nipPpk: string;
  namaKonsultan: string;
  jabatanKonsultan: string;
  namaPenyedia: string;
  jabatanPenyedia: string;
  rows: BarisTimeScheduleOultra29[];
  totalBobot: number;
  totalKumulatif: number;
  pelaksanaanPerMinggu?: number[];
  kumulatifPerMinggu?: number[];
  rencanaPerMinggu?: number[];
  deviasiPerMinggu?: number[];
  slotAktif?: number;
  totalMingguDinamis?: number;
}

export interface PropsLaporanTimeScheduleOultra29 {
  progresFisik: number;
  namaPaket: string;
  lokasiKegiatan: string;
  nomorLaporan: string;
  namaPelapor: string;
  nipPelapor: string;
  namaKepalaBidang: string;
  nipKepalaBidang: string;
  barisRabCetak?: any[];
  metadataKontrak?: Record<string, any> | null;
}

export interface EmitLaporanTimeScheduleOultra29 {
  (e: "update:progresFisik", val: number): void;
  (e: "update:dataTimeSchedule", payload: DataTimeScheduleOultra29): void;
}

export const mingguRomawi = ["I", "II", "III", "IV"] as const;
export const romawiBulan = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
] as const;
export const segmenSkalaKurvaOultra29 = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10];

export const parseTanggalKontrakOultra29 = (val: any): Date | null => {
  if (!val) return null;
  const d = new Date(String(val));
  return Number.isNaN(d.getTime()) ? null : d;
};

export const hitungDurasiMingguKontrakOultra29 = (
  meta?: Record<string, any> | null,
): number => {
  const tMulai = parseTanggalKontrakOultra29(
    meta?.tanggalMulai || meta?.tglMulai || meta?.startDate,
  );
  const tSelesai = parseTanggalKontrakOultra29(
    meta?.tanggalSelesai || meta?.tglSelesai || meta?.endDate,
  );
  if (tMulai && tSelesai && tSelesai.getTime() >= tMulai.getTime()) {
    const selisihHari = Math.max(
      7,
      Math.ceil(
        (tSelesai.getTime() - tMulai.getTime()) / (1000 * 60 * 60 * 24),
      ) + 1,
    );
    return Math.min(156, Math.max(4, Math.ceil(selisihHari / 7)));
  }

  const langsungMinggu = Number(
    meta?.jumlahMinggu || meta?.totalMinggu || meta?.durasiMinggu || 0,
  );
  if (langsungMinggu > 0) {
    return Math.min(156, Math.max(4, Math.ceil(langsungMinggu)));
  }

  const teksDurasi = String(
    meta?.waktuPelaksanaan ||
      meta?.masaPelaksanaan ||
      meta?.jangkaWaktu ||
      meta?.durasi ||
      "",
  );
  const angkaMatch = teksDurasi.match(/(\d+(?:[.,]\d+)?)/);
  if (angkaMatch) {
    const n = Number(angkaMatch[1].replace(",", "."));
    if (n > 0) {
      if (/tahun|multi\s*year/i.test(teksDurasi))
        return Math.min(156, Math.max(4, Math.ceil(n * 52)));
      if (/minggu|mgg/i.test(teksDurasi))
        return Math.min(156, Math.max(4, Math.ceil(n)));
      if (/bulan|bln/i.test(teksDurasi))
        return Math.min(156, Math.max(4, Math.ceil(n * 4.33)));
      return Math.min(156, Math.max(4, Math.ceil(n / 7)));
    }
  }

  const blnKontrak = Math.max(
    1,
    Number(meta?.jumlahBulanKontrak || meta?.jumlahBulan || meta?.bulanKe || 1),
  );
  return Math.min(156, Math.max(4, Math.ceil(blnKontrak * 4)));
};

export const buatMingguKosong = (panjang = 20): number[] =>
  Array.from({ length: Math.max(4, panjang) }, () => 0);

export const hitungSlotMingguAktif = (
  meta?: Record<string, any> | null,
  totalSlot = 20,
): number => {
  const bln = Math.max(1, Number(meta?.bulanKe || 1));
  const mgg = Math.min(4, Math.max(1, Number(meta?.mingguKe || 1)));
  const slotMeta = Math.max(0, (bln - 1) * 4 + (mgg - 1));
  return Math.min(Math.max(0, totalSlot - 1), slotMeta);
};

export const bangunRowsDariMingguanOultra29 = (
  rabRows: any[] | undefined,
  meta: Record<string, any> | null | undefined,
  pemeliharaanDefault: string,
  fallbackFisik: number,
): any[] => {
  if (!Array.isArray(rabRows) || rabRows.length === 0) {
    return [
      {
        isHeaderDivisi: true,
        kategoriDivisi: "I. PEKERJAAN PERSIAPAN",
        uraianPekerjaan: "I. PEKERJAAN PERSIAPAN",
        nilaiBobot: 0,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: "",
        pelaksanaanPersen: 0,
        kumulatifPersen: 0,
        rencanaPersen: 0,
        statusCptLambat: "",
      },
      {
        isHeaderDivisi: false,
        nomorUrutDivisi: "1",
        uraianPekerjaan: "Persiapan Lapangan & Mobilisasi",
        nilaiBobot: 10,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: 10,
        kumulatifPersen: 10,
        rencanaPersen: 10,
        statusCptLambat: "Sesuai",
      },
      {
        isHeaderDivisi: true,
        kategoriDivisi: "II. PEKERJAAN TANAH & KONSTRUKSI",
        uraianPekerjaan: "II. PEKERJAAN TANAH & KONSTRUKSI",
        nilaiBobot: 0,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: "",
        pelaksanaanPersen: 0,
        kumulatifPersen: 0,
        rencanaPersen: 0,
        statusCptLambat: "",
      },
      {
        isHeaderDivisi: false,
        nomorUrutDivisi: "1",
        uraianPekerjaan: "Pekerjaan Konstruksi / Saluran Utama",
        nilaiBobot: 60,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: Number(fallbackFisik || 40),
        kumulatifPersen: Number(fallbackFisik || 50),
        rencanaPersen: 50,
        statusCptLambat: "Sesuai",
      },
      {
        isHeaderDivisi: false,
        nomorUrutDivisi: "2",
        uraianPekerjaan: "Penyelesaian & Serah Terima",
        nilaiBobot: 30,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: 10,
        kumulatifPersen: 20,
        rencanaPersen: 20,
        statusCptLambat: "Sesuai",
      },
    ];
  }

  const slotAktif = hitungSlotMingguAktif(
    meta,
    Math.max(20, hitungDurasiMingguKontrakOultra29(meta)),
  );
  const grouped = kelompokkanDivisiOultra29(rabRows as any);
  const outRows: any[] = [];

  for (const grup of grouped) {
    const divLabel = String(grup?.divisi || "I. PEKERJAAN UTAMA").trim();
    const items = Array.isArray(grup?.items) ? grup.items : [];

    outRows.push({
      isHeaderDivisi: true,
      kategoriDivisi: divLabel,
      uraianPekerjaan: divLabel,
      nilaiBobot: 0,
      mingguPersen: buatMingguKosong(),
      rencanaMingguPersen: buatMingguKosong(),
      masaPemeliharaan: "",
      pelaksanaanPersen: 0,
      kumulatifPersen: 0,
      rencanaPersen: 0,
      statusCptLambat: "",
    });

    items.forEach((item: any, idxItem: number) => {
      const mingguArr = Array.isArray(item?.mingguPersen)
        ? Array.from(
            { length: Math.max(20, hitungDurasiMingguKontrakOultra29(meta)) },
            (_, i) =>
              bulatkan2DesimalOultra29(Number(item.mingguPersen[i] || 0)),
          )
        : buatMingguKosong();

      const rencanaArr = Array.isArray(item?.rencanaMingguPersen)
        ? Array.from(
            { length: Math.max(20, hitungDurasiMingguKontrakOultra29(meta)) },
            (_, i) =>
              bulatkan2DesimalOultra29(
                Number(item.rencanaMingguPersen[i] || 0),
              ),
          )
        : buatMingguKosong();

      const bobotMingguIni = bulatkan2DesimalOultra29(
        Number(item?.bobotMingguIniPersen ?? mingguArr[slotAktif] ?? 0),
      );
      const bobotMingguLalu = bulatkan2DesimalOultra29(
        Number(item?.bobotMingguLaluPersen ?? 0),
      );
      const bobotKumulatif = bulatkan2DesimalOultra29(
        Number(
          item?.totalBobotKumulatifPersen ?? bobotMingguLalu + bobotMingguIni,
        ),
      );
      const bobotRencana = bulatkan2DesimalOultra29(
        Number(item?.bobotRencanaPersen ?? rencanaArr[slotAktif] ?? 0),
      );

      if (!Array.isArray(item?.mingguPersen) && bobotMingguIni > 0) {
        mingguArr[slotAktif] = bobotMingguIni;
      }
      if (!Array.isArray(item?.rencanaMingguPersen) && bobotRencana > 0) {
        rencanaArr[slotAktif] = bobotRencana;
      }

      const bobotKontrak = bulatkan2DesimalOultra29(
        Number(item?.bobotKontrakPersen ?? item?.nilaiBobotPersen ?? 0),
      );

      outRows.push({
        isHeaderDivisi: false,
        nomorUrutDivisi: item?.nomorUrut || String(idxItem + 1),
        kategoriDivisi: divLabel,
        uraianPekerjaan: String(
          item?.uraianPekerjaan || item?.uraian || item?.namaItem || "",
        ).trim(),
        nilaiBobot: bobotKontrak,
        mingguPersen: mingguArr,
        rencanaMingguPersen: rencanaArr,
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: bobotMingguIni,
        kumulatifPersen: bobotKumulatif,
        rencanaPersen: bobotRencana,
        statusCptLambat: "Sesuai",
      });
    });
  }

  return outRows;
};
