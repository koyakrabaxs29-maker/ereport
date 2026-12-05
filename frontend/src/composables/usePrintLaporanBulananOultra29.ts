// File: frontend/src/composables/usePrintLaporanBulananOultra29.ts
// Developer ID: Oultra29 | Logika Kalkulasi & Metadata Cetak PrintLaporanBulananOultra29
import { computed, type Ref } from "vue";
import type { MetadataKontrakOultra29 } from "../components/laporan/laporanSharedOultra29";

export interface PrintLaporanBulananPropsOultra29 {
  form: {
    nomorLaporan: string;
    tanggalLaporan: string;
    namaPaket: string;
    lokasiKegiatan: string;
  };
  infoBidangAktif: {
    kepalaBidang: string;
    nipKabid: string;
  };
  namaPelapor: string;
  dataBulanan?: any;
  metadataKontrak?: MetadataKontrakOultra29 | null;
  statusVerifikasi?: string;
}

const ROMAWI_BULAN_BULANAN_OULTRA29 = ["I", "II", "III", "IV", "V", "VI"] as const;

export function usePrintLaporanBulananOultra29(
  propsRef: Ref<PrintLaporanBulananPropsOultra29>,
) {
  const kegiatanVal = computed(
    () =>
      propsRef.value.dataBulanan?.kegiatan ||
      propsRef.value.metadataKontrak?.namaKegiatan ||
      propsRef.value.form.lokasiKegiatan ||
      "-",
  );

  const pekerjaanVal = computed(
    () =>
      propsRef.value.dataBulanan?.pekerjaan ||
      propsRef.value.metadataKontrak?.namaPekerjaan ||
      propsRef.value.form.namaPaket ||
      "-",
  );

  const instansiVal = computed(
    () => propsRef.value.dataBulanan?.instansi || "DPUPR Kabupaten Karimun",
  );

  const kontraktorVal = computed(
    () =>
      propsRef.value.dataBulanan?.kontraktor ||
      propsRef.value.metadataKontrak?.namaPenyediaJasa ||
      propsRef.value.namaPelapor ||
      "-",
  );

  const suratPerjanjianVal = computed(
    () =>
      propsRef.value.dataBulanan?.suratPerjanjianKerja ||
      propsRef.value.metadataKontrak?.nomorSpkKontrak ||
      propsRef.value.form.nomorLaporan ||
      "-",
  );

  const tanggalSpkVal = computed(
    () =>
      propsRef.value.dataBulanan?.tanggalSpk ||
      propsRef.value.metadataKontrak?.tanggalSpkKontrak ||
      "-",
  );

  const waktuPelaksanaanVal = computed(
    () => propsRef.value.dataBulanan?.waktuPelaksanaan || "-",
  );

  const pekerjaanDimulaiVal = computed(
    () =>
      propsRef.value.dataBulanan?.pekerjaanDimulaiTgl ||
      propsRef.value.metadataKontrak?.tanggalMulai ||
      propsRef.value.form.tanggalLaporan ||
      "-",
  );

  const pekerjaanSelesaiVal = computed(
    () =>
      propsRef.value.dataBulanan?.pekerjaanSelesaiTgl ||
      propsRef.value.metadataKontrak?.tanggalSelesai ||
      "-",
  );

  const bulanKeVal = computed(() => {
    if (propsRef.value.dataBulanan?.bulanKe) {
      return propsRef.value.dataBulanan.bulanKe;
    }
    const bln = Number(propsRef.value.metadataKontrak?.bulanKe || 1);
    return ROMAWI_BULAN_BULANAN_OULTRA29[bln - 1] || String(bln);
  });

  const tanggalMulaiMingguanBulan1 = computed(
    () =>
      propsRef.value.dataBulanan?.tanggalPeriodeMulai ||
      propsRef.value.metadataKontrak?.tanggalMulai ||
      propsRef.value.form.tanggalLaporan ||
      "-",
  );

  const tanggalSelesaiMingguanBulan1 = computed(
    () =>
      propsRef.value.dataBulanan?.tanggalPeriodeSelesai ||
      propsRef.value.metadataKontrak?.tanggalSelesai ||
      "-",
  );

  const itemsVal = computed(() => {
    if (
      Array.isArray(propsRef.value.dataBulanan?.items) &&
      propsRef.value.dataBulanan.items.length > 0
    ) {
      return propsRef.value.dataBulanan.items;
    }
    return [];
  });

  const grupDivisiBulanan = computed(() => {
    const map = new Map<string, any[]>();
    itemsVal.value.forEach((it: any, idx: number) => {
      const divisi = String(it?.kategoriDivisi || "I. PEKERJAAN UTAMA").trim();
      if (!map.has(divisi)) map.set(divisi, []);
      map.get(divisi)!.push({
        ...it,
        nomorUrut: it?.nomorUrut ?? idx + 1,
      });
    });
    return Array.from(map.entries()).map(([divisi, items]) => ({
      divisi,
      items,
    }));
  });

  const totalBobotVal = computed(() =>
    Number(
      propsRef.value.dataBulanan?.totalBobot ??
        itemsVal.value.reduce(
          (acc: number, it: any) => acc + Number(it?.nilaiBobotPersen || 0),
          0,
        ),
    ),
  );

  const totalTingkatPenyelesaianVal = computed(() =>
    Number(
      propsRef.value.dataBulanan?.totalTingkatPenyelesaian ??
        itemsVal.value.reduce((acc: number, it: any) => {
          const bobot = Number(it?.nilaiBobotPersen || 0);
          const tahap = Number(it?.tahapPenyelesaianPersen || 0);
          return acc + (bobot * tahap) / 100;
        }, 0),
    ),
  );

  return {
    kegiatanVal,
    pekerjaanVal,
    instansiVal,
    kontraktorVal,
    suratPerjanjianVal,
    tanggalSpkVal,
    waktuPelaksanaanVal,
    pekerjaanDimulaiVal,
    pekerjaanSelesaiVal,
    bulanKeVal,
    tanggalMulaiMingguanBulan1,
    tanggalSelesaiMingguanBulan1,
    itemsVal,
    grupDivisiBulanan,
    totalBobotVal,
    totalTingkatPenyelesaianVal,
  };
}
