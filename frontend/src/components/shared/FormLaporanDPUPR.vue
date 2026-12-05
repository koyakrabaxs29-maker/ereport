<!-- File: frontend/src/components/FormLaporanDPUPR.vue -->
<!-- Developer ID: Oultra29 | Komponen Induk Form Laporan Pekerjaan DPUPR Kabupaten Karimun -->
<script setup lang="ts">
import { computed, reactive, ref , watch } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  DAFTAR_BIDANG_LAPORAN,
  DAFTAR_TEMPLATE_LAPORAN,
  useFormLaporanOultra29,
  type KodeBidangDPUPR,
} from "../../composables/useFormLaporanOultra29";
import LaporanDokumentasiSection from "../laporan/LaporanDokumentasiSection.vue";
import LaporanRabProgressSection from "../laporan/LaporanRabProgressSection.vue";
import { kelompokkanDivisiOultra29 } from "../laporan/laporanSharedOultra29";
import LaporanTenagaKerjaSection from "../laporan/LaporanTenagaKerjaSection.vue";
import LaporanTimeScheduleSection from "../laporan/LaporanTimeScheduleSection.vue";
import LaporanPrintPreviewSection from "../laporan/LaporanPrintPreviewSection.vue";
import LaporanBulananSection from "../laporan/LaporanBulananSection.vue";

interface Props {
  apiBaseUrl?: string;
  accessToken?: string;
  defaultKodeBidang?: KodeBidangDPUPR;
  lockBidang?: boolean;
  paketAktif?: Record<string, any> | null;
  namaPelapor?: string;
  nipPelapor?: string;
  jabatanPelapor?: string;
}

const props = withDefaults(defineProps<Props>(), {
  apiBaseUrl: "http://127.0.0.1:3001",
  accessToken: "",
  defaultKodeBidang: "SDA",
  lockBidang: false,
  paketAktif: null,
  namaPelapor: "Ir. Ahmad Fauzi, ST",
  nipPelapor: "198405122010011008",
  jabatanPelapor: "Pengawas Teknis / Pelapor Lapangan",
});

const emit = defineEmits<{
  (e: "submitted", payload: Record<string, unknown>): void;
}>();

const {
  form,
  draftFoto,
  dokumentasiList,
  isUploadingFoto,
  isSubmitting,
  statusPesan,
  errorPesan,
  hasilTerakhir,
  infoBidangAktif,
  infoTemplateAktif,
  ambilKoordinatGps,
  unggahFotoDokumentasi,
  hapusDokumentasi,
  resolveUrlGambar,
  kirimLaporanKeServer,
  detailRealisasiItem,
  barisRabCetak,
  metadataKontrak,
  detailTenagaBahanAlat,
  cetakDokumenResmi,
} = useFormLaporanOultra29(props, (payload) => emit("submitted", payload));

const isLanjutHariBerikutnyaOultra29 = ref(false);

const tambahSatuHariKalenderOultra29 = (tglStr: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tglStr || "").trim());
  if (!match) return tglStr;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  dt.setUTCDate(dt.getUTCDate() + 1);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const naikkanNomorLaporanOultra29 = (nomorSaatIni: string): string => {
  const raw = String(nomorSaatIni || "").trim();
  if (!raw) return "";
  const match = /^(.*?)(\d+)(\D*)$/.exec(raw);
  if (!match) return raw;
  const [, prefix, angkaStr, suffix] = match;
  const berikutnya = String(Number(angkaStr) + 1).padStart(angkaStr.length, "0");
  return `${prefix}${berikutnya}${suffix}`;
};

const kirimDanLanjutHariBerikutnyaOultra29 = async () => {
  if (isSubmitting.value || isUploadingFoto.value || isLanjutHariBerikutnyaOultra29.value) return;
  isLanjutHariBerikutnyaOultra29.value = true;
  try {
    await kirimLaporanKeServer();
    if (errorPesan.value || !hasilTerakhir.value) return;

    const tglBerikutnya = tambahSatuHariKalenderOultra29(form.tanggalLaporan);
    if (tglBerikutnya) {
      form.tanggalLaporan = tglBerikutnya;
      tanggalPickerHarian.value = tglBerikutnya;
      catatanHarianKhusus.value = formatCatatanOtomatisOultra29(tglBerikutnya);
    }

    const nomorBerikutnya = naikkanNomorLaporanOultra29(form.nomorLaporan);
    if (nomorBerikutnya) {
      form.nomorLaporan = nomorBerikutnya;
    }

    simpanDraftTenagaKerjaOultra29(false);
    statusPesan.value = `Laporan tersimpan. Form dilanjutkan ke tanggal ${form.tanggalLaporan} (${DEVELOPER_ID_OULTRA29}).`;
  } finally {
    isLanjutHariBerikutnyaOultra29.value = false;
  }
};

const pejabatSistemOultra29 = computed(() => {
  const pkt = (props.paketAktif || {}) as Record<string, any>;
  const meta = metadataKontrak.value;
  return {
    namaPpk:
      pkt.namaPpk ||
      pkt.ppkNama ||
      infoBidangAktif.value.kepalaBidang ||
      "Sesuai Data Sistem PPK",
    nipPpk:
      pkt.nipPpk ||
      pkt.ppkNip ||
      infoBidangAktif.value.nipKabid ||
      "-",
    namaPptk:
      pkt.namaPptk ||
      pkt.pptkNama ||
      meta?.namaPptk ||
      "Sesuai Data Sistem PPTK",
    nipPptk:
      pkt.nipPptk ||
      pkt.pptkNip ||
      meta?.nipPptk ||
      "-",
    namaPembantuPptk:
      pkt.namaPembantuPptk ||
      pkt.pembantuPptkNama ||
      meta?.namaPembantuPptk ||
      "Sesuai Data Sistem Pembantu PPTK",
    nipPembantuPptk:
      pkt.nipPembantuPptk ||
      pkt.pembantuPptkNip ||
      meta?.nipPembantuPptk ||
      "-",
  };
});

const metadataKontrakGabunganOultra29 = computed(() => {
  const base = (metadataKontrak.value || {}) as Record<string, any>;
  const pjb = pejabatSistemOultra29.value;
  return {
    ...base,
    nomorSpkKontrak: form.nomorSpkKontrak || base.nomorSpkKontrak || "00/000/000",
    tanggalSpkKontrak: form.tanggalSpkKontrak || base.tanggalSpkKontrak || "00 xx 0000",
    namaKegiatan: base.namaKegiatan || infoBidangAktif.value.nama || "",
    namaPekerjaan: form.namaPaket || base.namaPekerjaan || "",
    mingguKe: Number(base.mingguKe || 1),
    bulanKe: Number(base.bulanKe || 1),
    tanggalMulai: base.tanggalMulai || form.tanggalLaporan || "",
    tanggalSelesai: base.tanggalSelesai || form.tanggalLaporan || "",
    nilaiKontrakRab: Number(base.nilaiKontrakRab || 0),
    namaPenyediaJasa: form.namaPenyediaJasa || base.namaPenyediaJasa || "",
    namaDirekturPenyedia: form.namaDirekturPenyedia || base.namaDirekturPenyedia || "",
    namaPelaksanaTeknis: form.namaPelaksanaTeknis || base.namaPelaksanaTeknis || "",
    namaPengawasLapangan: form.namaPengawasLapangan || base.namaPengawasLapangan || "",
    namaKonsultanPengawas: form.namaKonsultanPengawas || base.namaKonsultanPengawas || "",
    namaDirekturKonsultan: form.namaDirekturKonsultan || base.namaDirekturKonsultan || "",
    namaSupervisiEngineering: form.namaSupervisiEngineering || base.namaSupervisiEngineering || "",
    namaInspector: form.namaInspector || base.namaInspector || "",
    namaPpk: pjb.namaPpk,
    nipPpk: pjb.nipPpk,
    namaPptk: pjb.namaPptk,
    nipPptk: pjb.nipPptk,
    namaPembantuPptk: pjb.namaPembantuPptk,
    nipPembantuPptk: pjb.nipPembantuPptk,
  };
});

const detailLaporanHarianGabunganOultra29 = computed(() => {
  const meta = metadataKontrakGabunganOultra29.value;
  const pjb = pejabatSistemOultra29.value;
  return {
    catatanHariIni: catatanHarianKhusus.value,
    jamMulai: jamMulaiHarian.value,
    jamSelesai: jamSelesaiHarian.value,
    cuaca: cuacaHarian.value,
    peralatanKerja: peralatanKerjaHarian.value,
    tenagaKerja: tenagaKerjaHarian,
    bahanBangunan: bahanBangunanHarian,
    nomorSpkKontrak: meta.nomorSpkKontrak,
    tanggalSpkKontrak: meta.tanggalSpkKontrak,
    namaKonsultanPengawas: meta.namaKonsultanPengawas,
    namaInspektor: form.namaInspector || namaInspektorHarian.value || meta.namaSupervisiEngineering || "",
    namaPenyediaJasa: meta.namaPenyediaJasa,
    pengawasLapangan: form.namaPengawasLapangan || namaPelaksanaHarian.value || "",
    namaPelaksanaLapangan: form.namaPengawasLapangan || form.namaPelaksanaTeknis || namaPelaksanaHarian.value || "",
    namaPembantuPptk: pjb.namaPembantuPptk,
    nipPembantuPptk: pjb.nipPembantuPptk,
    namaPptk: pjb.namaPptk,
    nipPptk: pjb.nipPptk,
  };
});

const dataBulananGabunganOultra29 = computed(() => {
  const base = (bulananSyncOultra29.payload || ringkasanBulananData || {}) as Record<string, any>;
  const meta = metadataKontrakGabunganOultra29.value;
  const pjb = pejabatSistemOultra29.value;
  return {
    ...base,
    nomorSpkKontrak: meta.nomorSpkKontrak,
    tanggalSpkKontrak: meta.tanggalSpkKontrak,
    namaPekerjaan: meta.namaPekerjaan,
    namaPenyediaJasa: meta.namaPenyediaJasa,
    namaDirekturPenyedia: form.namaDirekturPenyedia || base.namaDirekturPenyedia || "",
    namaKonsultanPengawas: meta.namaKonsultanPengawas,
    namaDirekturKonsultan: form.namaDirekturKonsultan || base.namaDirekturKonsultan || "",
    namaPpk: pjb.namaPpk,
    nipPpk: pjb.nipPpk,
    namaPptk: pjb.namaPptk,
    nipPptk: pjb.nipPptk,
  };
});

const dataTimeScheduleGabunganOultra29 = computed(() => {
  const base = (timeScheduleSyncOultra29.payload || _jadwalTimeScheduleComputedOultra29.value || {}) as Record<string, any>;
  const meta = metadataKontrakGabunganOultra29.value;
  const pjb = pejabatSistemOultra29.value;
  return {
    ...base,
    nomorSpkKontrak: meta.nomorSpkKontrak,
    tanggalSpkKontrak: meta.tanggalSpkKontrak,
    namaPekerjaan: meta.namaPekerjaan,
    namaPenyediaJasa: meta.namaPenyediaJasa,
    namaPenyedia: form.namaDirekturPenyedia || base.namaPenyedia || "",
    namaKonsultanPengawas: meta.namaKonsultanPengawas,
    namaKonsultan: form.namaDirekturKonsultan || base.namaKonsultan || "",
    namaPpk: pjb.namaPpk,
    nipPpk: pjb.nipPpk,
  };
});

const isModeLaporanHarian = computed(() => form.jenisTemplate === "LAPORAN_HARIAN");
const catatanHarianKhusus = ref("");
const jamMulaiHarian = ref("08:00");
const jamSelesaiHarian = ref("16:00");
const cuacaHarian = ref("Cerah");
const peralatanKerjaHarian = ref("- Peralatan Tukang Lengkap\n- Molen");

// Daftar tenaga kerja dikosongkan di awal agar diisi sesuai bidang & jenis pekerjaan (Oultra29)
interface ItemTenagaKerjaHarianOultra29 {
  keahlian: string;
  jumlah: number;
}
const tenagaKerjaHarian = reactive<ItemTenagaKerjaHarianOultra29[]>([]);
const statusPekerjaHarianOultra29 = ref("");

const getStorageKeyTenagaKerjaOultra29 = (): string => {
  const bidang = (form.kodeBidang || "UMUM").trim().toUpperCase();
  const paket = (form.paketId || form.namaPaket || "DEFAULT").trim().toUpperCase();
  return `ereport_oultra29_tenaga_kerja_${bidang}_${paket}`;
};

let sedangMemuatTenagaKerjaOultra29 = false;

const simpanDraftTenagaKerjaOultra29 = (tandaiStatus = false) => {
  if (typeof window === "undefined" || sedangMemuatTenagaKerjaOultra29) return;
  try {
    const dataDraft = tenagaKerjaHarian
      .map((item) => ({
        keahlian: String(item.keahlian || "").trim(),
        jumlah: Number(item.jumlah ?? 0) || 0,
      }))
      .filter((item) => item.keahlian.length > 0 || item.jumlah > 0);

    if (dataDraft.length === 0) {
      window.localStorage.removeItem(getStorageKeyTenagaKerjaOultra29());
      if (tandaiStatus) statusPekerjaHarianOultra29.value = "";
      return;
    }

    window.localStorage.setItem(
      getStorageKeyTenagaKerjaOultra29(),
      JSON.stringify(dataDraft),
    );
    if (tandaiStatus) {
      statusPekerjaHarianOultra29.value = "Tersimpan otomatis";
    }
  } catch {
    // Abaikan error penyimpanan lokal tenaga kerja
  }
};

const muatTemplateTenagaKerjaOultra29 = () => {
  if (typeof window === "undefined") return;
  sedangMemuatTenagaKerjaOultra29 = true;
  try {
    const raw = window.localStorage.getItem(getStorageKeyTenagaKerjaOultra29());
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      tenagaKerjaHarian.splice(0, tenagaKerjaHarian.length);
      for (const item of parsed) {
        const keahlian = String(item?.keahlian || "").trim();
        const jumlah = Number(item?.jumlah ?? 0) || 0;
        if (keahlian || jumlah > 0) {
          tenagaKerjaHarian.push({
            keahlian: keahlian ? keahlian.toUpperCase() : "",
            jumlah,
          });
        }
      }
    }
  } catch {
    // Abaikan error parse template tenaga kerja
  } finally {
    sedangMemuatTenagaKerjaOultra29 = false;
  }
};

const simpanTemplateTenagaKerjaOultra29 = () => {
  if (typeof window === "undefined") return;
  const dataSimpan = tenagaKerjaHarian
    .map((item) => ({
      keahlian: (item.keahlian || "").trim().toUpperCase(),
      jumlah: Number(item.jumlah ?? 0) || 0,
    }))
    .filter((item) => item.keahlian.length > 0);

  tenagaKerjaHarian.splice(0, tenagaKerjaHarian.length, ...dataSimpan);
  window.localStorage.setItem(
    getStorageKeyTenagaKerjaOultra29(),
    JSON.stringify(dataSimpan),
  );
  statusPekerjaHarianOultra29.value = "Tersimpan untuk hari berikutnya";
};

const tambahBarisTenagaKerjaOultra29 = () => {
  tenagaKerjaHarian.push({ keahlian: "", jumlah: 0 });
  statusPekerjaHarianOultra29.value = "";
};

const hapusBarisTenagaKerjaOultra29 = (idx: number) => {
  tenagaKerjaHarian.splice(idx, 1);
  statusPekerjaHarianOultra29.value = "";
};

const resetTenagaKerjaOultra29 = () => {
  tenagaKerjaHarian.splice(0, tenagaKerjaHarian.length);
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(getStorageKeyTenagaKerjaOultra29());
  }
  statusPekerjaHarianOultra29.value = "Direset";
};
const bahanBangunanHarian = reactive(
  Array.from({ length: 8 }, () => ({ uraian: "", masuk: "", diterima: "", ditolak: "" })),
);
const tambahBarisBahanHarianOultra29 = () => {
  bahanBangunanHarian.push({ uraian: "", masuk: "", diterima: "", ditolak: "" });
};
const namaInspektorHarian = ref("");
const namaPelaksanaHarian = ref("");
// Helper format tanggal otomatis untuk "Catatan Pada Hari Ini" (Oultra29)
const namaHariOultra29 = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jum'at",
  "Sabtu",
];
const namaBulanOultra29 = [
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

const formatCatatanOtomatisOultra29 = (isoDate?: string | null): string => {
  const nilai = (isoDate || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nilai);
  if (!match) return "";
  const tahun = Number(match[1]);
  const bulanIdx = Number(match[2]) - 1;
  const tanggal = Number(match[3]);
  const dt = new Date(Date.UTC(tahun, bulanIdx, tanggal));
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getUTCFullYear() !== tahun ||
    dt.getUTCMonth() !== bulanIdx ||
    dt.getUTCDate() !== tanggal
  ) {
    return "";
  }
  const hari = namaHariOultra29[dt.getUTCDay()];
  const tglPad = String(tanggal).padStart(2, "0");
  const bulan = namaBulanOultra29[bulanIdx] || match[2];
  return `${hari}, ${tglPad} ${bulan} ${tahun}`;
};

const tanggalPickerHarian = ref<string>(form.tanggalLaporan || "");

watch(
  tanggalPickerHarian,
  (tglBaru: string) => {
    if (!tglBaru) return;
    form.tanggalLaporan = tglBaru;
    catatanHarianKhusus.value = formatCatatanOtomatisOultra29(tglBaru);
  },
  { immediate: true },
);

watch(
  () => form.tanggalLaporan,
  (tglForm: string) => {
    if (tglForm && tglForm !== tanggalPickerHarian.value) {
      tanggalPickerHarian.value = tglForm;
    }
  },
);
watch(
  tenagaKerjaHarian,
  () => {
    simpanDraftTenagaKerjaOultra29(false);
  },
  { deep: true },
);

watch(
  () => form.jenisTemplate,
  (_baru, lama) => {
    if (lama === "LAPORAN_HARIAN") {
      simpanDraftTenagaKerjaOultra29(false);
    }
  },
);
watch(
  () => [form.kodeBidang, form.paketId, form.namaPaket, isModeLaporanHarian.value],
  ([, , , aktifHarian]) => {
    if (aktifHarian) {
      muatTemplateTenagaKerjaOultra29();
    }
  },
  { immediate: true },
);

const isModeTenagaKerja = computed(
  () => form.jenisTemplate === "LAPORAN_MINGGUAN_TENAGA_KERJA",

);
const isModeLaporanBulanan = computed(() => form.jenisTemplate === "LAPORAN_BULANAN");
const isModeTimeSchedule = computed(() => form.jenisTemplate === "TIME_SCHEDULE");
const bulananSyncOultra29 = reactive<{ payload: Record<string, any> | null }>({ payload: null });
const ringkasanBulananData = computed(() => {
  const rows = Array.isArray(barisRabCetak.value) ? barisRabCetak.value : [];
  const meta: Record<string, any> = metadataKontrak.value || {};
  const blnNum = Number(meta.bulanKe || 1);
  const romawi = ["I", "II", "III", "IV", "V", "VI"];
  const grouped = kelompokkanDivisiOultra29(rows as any);
  const items = grouped.flatMap((grup: any) =>
    (Array.isArray(grup?.items) ? grup.items : []).map((row: any, idx: number) => {
      const uraian = String(row?.uraianPekerjaan || row?.uraian || "").trim();
      const volKontrak = Number(row?.volumeKontrak ?? 0);
      const satuan = String(row?.satuan || "").trim();
      const volumeStr = volKontrak > 0 ? `${volKontrak.toFixed(2)} ${satuan}`.trim() : satuan || "-";
      const bobotKontrak = Number(row?.bobotKontrakPersen ?? row?.nilaiBobotPersen ?? 0);
      const bobotKumulatif = Number(
        row?.totalBobotKumulatifPersen ??
          (Number(row?.bobotMingguLaluPersen ?? 0) + Number(row?.bobotMingguIniPersen ?? 0)),
      );
      const tahapPersen =
        bobotKontrak > 0
          ? Math.min(100, Math.max(0, Number(((bobotKumulatif / bobotKontrak) * 100).toFixed(2))))
          : Math.min(100, Math.max(0, Number(row?.tahapPenyelesaianPersen ?? 0)));
      return {
        kategoriDivisi: String(grup?.divisi || row?.kategoriDivisi || "I. PEKERJAAN UTAMA").trim(),
        nomorUrut: row?.nomorUrut ?? idx + 1,
        uraianPekerjaan: uraian || "Uraian Pekerjaan Mingguan",
        volumeJenisPekerjaan: volumeStr,
        nilaiBobotPersen: Number(bobotKontrak.toFixed(2)),
        tahapPenyelesaianPersen: tahapPersen,
      };
    }),
  );
  const totalBobot = Number(
    items.reduce((acc: number, it: any) => acc + Number(it.nilaiBobotPersen || 0), 0).toFixed(2),
  );
  const totalTingkatPenyelesaian = Number(
    items
      .reduce(
        (acc: number, it: any) =>
          acc + (Number(it.nilaiBobotPersen || 0) * Number(it.tahapPenyelesaianPersen || 0)) / 100,
        0,
      )
      .toFixed(2),
  );
  return {
    kegiatan: meta.namaKegiatan || form.lokasiKegiatan || "-",
    pekerjaan: meta.namaPekerjaan || form.namaPaket || "-",
    instansi: "DPUPR Kabupaten Karimun",
    kontraktor: meta.namaPenyediaJasa || props.namaPelapor || "-",
    suratPerjanjianKerja: meta.nomorSpkKontrak || form.nomorLaporan || "-",
    tanggalSpk: meta.tanggalSpkKontrak || "-",
    waktuPelaksanaan: "180 Hari Kalender",
    pekerjaanDimulaiTgl: meta.tanggalMulai || form.tanggalLaporan || "-",
    pekerjaanSelesaiTgl: meta.tanggalSelesai || "-",
    bulanKe: romawi[blnNum - 1] || String(blnNum),
    tanggalPeriodeMulai: meta.tanggalMulai || form.tanggalLaporan || "-",
    tanggalPeriodeSelesai: meta.tanggalSelesai || "-",
    items,
    totalBobot,
    totalTingkatPenyelesaian,
  };
});
const timeScheduleSyncOultra29 = reactive<{ payload: any }>({ payload: null });
const _jadwalTimeScheduleComputedOultra29 = computed(() => {
  const rows = Array.isArray(barisRabCetak.value) ? barisRabCetak.value : [];
  const meta: Record<string, any> = metadataKontrak.value || {};
  const bln = Math.min(5, Math.max(1, Number(meta.bulanKe || 1)));
  const mgg = Math.min(4, Math.max(1, Number(meta.mingguKe || 1)));
  const slotAktif = Math.min(19, Math.max(0, (bln - 1) * 4 + (mgg - 1)));

  const grouped = kelompokkanDivisiOultra29(rows as any);
  const mappedRows: any[] = [];
  const itemRowsOnly: any[] = [];

  for (const grup of grouped) {
    const divLabel = String(grup?.divisi || "I. PEKERJAAN UTAMA").trim();
    const items = Array.isArray(grup?.items) ? grup.items : [];

    mappedRows.push({
      isHeaderDivisi: true,
      kategoriDivisi: divLabel,
      uraianPekerjaan: divLabel,
      nilaiBobot: 0,
      mingguPersen: Array.from({ length: 20 }, () => 0),
      masaPemeliharaan: "",
      pelaksanaanPersen: 0,
      kumulatifPersen: 0,
      rencanaPersen: 0,
      statusCptLambat: "",
    });

    items.forEach((row: any, idxItem: number) => {
      const uraian = String(row?.uraianPekerjaan || row?.uraian || "").trim();
      const nilaiBobot = Number(
        Number(row?.bobotKontrakPersen ?? row?.nilaiBobotPersen ?? 0).toFixed(2),
      );
      const mingguArr = Array.isArray(row?.mingguPersen)
        ? Array.from({ length: 20 }, (_, i) => Number(Number(row.mingguPersen[i] || 0).toFixed(2)))
        : Array.from({ length: 20 }, () => 0);

      const bobotMingguIni = Number(
        Number(row?.bobotMingguIniPersen ?? mingguArr[slotAktif] ?? 0).toFixed(2),
      );
      const bobotMingguLalu = Number(Number(row?.bobotMingguLaluPersen ?? 0).toFixed(2));
      const bobotKumulatif = Number(
        Number(row?.totalBobotKumulatifPersen ?? bobotMingguLalu + bobotMingguIni).toFixed(2),
      );
      const bobotRencana = Number(Number(row?.bobotRencanaPersen ?? 0).toFixed(2));

      if (!Array.isArray(row?.mingguPersen) && bobotMingguIni > 0) {
        mingguArr[slotAktif] = bobotMingguIni;
      }

      const mappedItem = {
        isHeaderDivisi: false,
        nomorUrutDivisi: row?.nomorUrut || String(idxItem + 1),
        kategoriDivisi: divLabel,
        uraianPekerjaan: uraian || "Uraian Pekerjaan Mingguan",
        nilaiBobot,
        mingguPersen: mingguArr,
        masaPemeliharaan: String(meta.masaPemeliharaan || "180 Hari Kalender"),
        pelaksanaanPersen: bobotMingguIni,
        kumulatifPersen: bobotKumulatif,
        rencanaPersen: bobotRencana,
        statusCptLambat: "Sesuai",
      };

      mappedRows.push(mappedItem);
      itemRowsOnly.push(mappedItem);
    });
  }

  const pelaksanaanPerMinggu = Array.from({ length: 20 }, (_, mIdx) =>
    Number(
      itemRowsOnly.reduce((acc, r) => acc + Number(r.mingguPersen?.[mIdx] || 0), 0).toFixed(2),
    ),
  );

  let jalan = 0;
  const kumulatifPerMinggu = pelaksanaanPerMinggu.map((val, mIdx) => {
    jalan = Number((jalan + Number(val || 0)).toFixed(2));
    return mIdx <= slotAktif ? jalan : 0;
  });

  const rencanaPerMinggu = Array.from({ length: 20 }, (_, mIdx) =>
    mIdx <= slotAktif
      ? Number(itemRowsOnly.reduce((s, r) => s + Number(r.rencanaPersen || 0), 0).toFixed(2))
      : 0,
  );

  const deviasiPerMinggu = Array.from({ length: 20 }, (_, mIdx) =>
    mIdx <= slotAktif
      ? Number(((kumulatifPerMinggu[mIdx] || 0) - (rencanaPerMinggu[mIdx] || 0)).toFixed(2))
      : 0,
  );

  const totalBobot = Number(
    itemRowsOnly.reduce((acc, r) => acc + Number(r.nilaiBobot || 0), 0).toFixed(2),
  );
  const totalKumulatif = Number(Number(kumulatifPerMinggu[slotAktif] ?? 0).toFixed(2));

  return {
    kegiatan: meta.namaKegiatan || form.lokasiKegiatan || "-",
    pekerjaan: meta.namaPekerjaan || form.namaPaket || "-",
    nomorSpk: meta.nomorSpkKontrak || form.nomorLaporan || "-",
    masaPemeliharaanDefault: String(meta.masaPemeliharaan || "180 Hari Kalender"),
    namaPpk: infoBidangAktif.value.kepalaBidang || "Nama Lengkap",
    nipPpk: infoBidangAktif.value.nipKabid || "-",
    namaKonsultan: "Nama Lengkap",
    jabatanKonsultan: "Direktur",
    namaPenyedia: props.namaPelapor || "Nama Lengkap",
    jabatanPenyedia: "Direktur",
    rows: mappedRows,
    totalBobot,
    totalKumulatif,
    pelaksanaanPerMinggu,
    kumulatifPerMinggu,
    rencanaPerMinggu,
    deviasiPerMinggu,
    slotAktif,
  };
});
</script>

<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="w-full box-border px-0 py-6 space-y-6 overflow-x-hidden"
  >
    <!-- Panel Input Form Terintegrasi (Disembunyikan saat Cetak PDF) -->
    <section
      class="print:hidden w-full box-border bg-white border-y border-slate-200 rounded-none shadow-sm px-8 py-6 space-y-5"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4"
      >
        <div>
          <span
            class="text-xs font-mono uppercase tracking-wider text-blue-900 font-bold"
          >
            e-Report &bull; {{ infoTemplateAktif.kodeDokumen }}
          </span>
          <h1 class="text-lg font-extrabold text-slate-900 mt-0.5">
            {{ infoTemplateAktif.judulResmi }}
          </h1>
        </div>
        <div class="flex items-center gap-2">
          <button
            v-if="isModeLaporanHarian"
            type="button"
            :disabled="isSubmitting || isUploadingFoto || isLanjutHariBerikutnyaOultra29"
            @click="kirimDanLanjutHariBerikutnyaOultra29"
            class="px-3.5 py-2 rounded-[4px] border border-emerald-500/40 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
          >
            {{ isLanjutHariBerikutnyaOultra29 ? "Memproses..." : "Kirim & Lanjut Hari Berikutnya" }}
          </button>
          <button
            type="button"
            :disabled="isSubmitting || isUploadingFoto || isLanjutHariBerikutnyaOultra29"
            @click="kirimLaporanKeServer"
            class="px-4 py-2 rounded-[4px] border border-blue-400/40 bg-blue-900/95 hover:bg-blue-800 backdrop-blur-md disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
          >
            {{ isSubmitting ? "Mengirim..." : "Kirim Laporan" }}
          </button>
        </div>
      </div>

      <div
        v-if="statusPesan"
        class="rounded-[4px] bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800"
      >
        {{ statusPesan }}
      </div>
      <div
        v-if="errorPesan"
        class="rounded-[4px] bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-800"
      >
        {{ errorPesan }}
      </div>

      <!-- 1. Pemilihan Bidang & Format Dokumen Resmi -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Bidang</label
          >
          <select
            v-model="form.kodeBidang"
            :disabled="props.lockBidang"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
          >
            <option
              v-for="(b, kode) in DAFTAR_BIDANG_LAPORAN"
              :key="kode"
              :value="kode"
            >
              {{ kode }} - {{ b.nama }}
            </option>
          </select>
        </div>

        <div class="md:col-span-2">
          <label class="block font-bold text-slate-700 mb-1">
            Kategori
          </label>
          <select
            v-model="form.jenisTemplate"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900 font-semibold"
          >
            <option
              v-for="tpl in DAFTAR_TEMPLATE_LAPORAN"
              :key="tpl.kode"
              :value="tpl.kode"
            >
              {{ tpl.judulResmi }}
            </option>
          </select>
        </div>
      </div>

      <!-- 2. Data Kontrak, Tanggal Laporan & Progres Fisik [Oultra29] -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Nomor Kontrak/Surat Perjanjian Kerja</label
          >
          <input
            v-model="form.nomorSpkKontrak"
            type="text"
            placeholder="00/000/000"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 font-mono"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Tanggal Kontrak</label
          >
          <input
            v-model="form.tanggalSpkKontrak"
            type="text"
            placeholder="00 xx 0000"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Tanggal Laporan</label
          >
          <input
            v-model="form.tanggalLaporan"
            type="date"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            Progres Fisik Kumulatif (%)
          </label>
          <input
            v-model.number="form.progresFisik"
            :readonly="!isModeTenagaKerja && !isModeLaporanBulanan && !isModeTimeSchedule"
            type="number"
            min="0"
            max="100"
            step="0.01"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 font-extrabold text-blue-950 bg-blue-50/60"
          />
        </div>
      </div>

      <!-- 3. Judul Pekerjaan, Lokasi Kegiatan & Koordinat GPS [Oultra29] -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs items-end">
        <div class="md:col-span-4">
          <label class="block font-bold text-slate-700 mb-1"
            >Judul Pekerjaan</label
          >
          <input
            v-model="form.namaPaket"
            type="text"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div class="md:col-span-4">
          <label class="block font-bold text-slate-700 mb-1"
            >Lokasi Kegiatan</label
          >
          <input
            v-model="form.lokasiKegiatan"
            type="text"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div class="md:col-span-3">
          <label class="block font-bold text-slate-700 mb-1"
            >Koordinat GPS</label
          >
          <div class="flex gap-1">
            <input
              v-model.number="form.latitude"
              type="number"
              step="any"
              placeholder="Lat"
              class="w-1/2 rounded-[4px] border border-slate-300 px-2 py-2"
            />
            <input
              v-model.number="form.longitude"
              type="number"
              step="any"
              placeholder="Lng"
              class="w-1/2 rounded-[4px] border border-slate-300 px-2 py-2"
            />
          </div>
        </div>
        <div class="md:col-span-1">
          <button
            type="button"
            @click="ambilKoordinatGps"
            class="w-full rounded-[4px] border border-sky-300 bg-sky-50 px-2 py-2 font-bold text-sky-900 hover:bg-sky-100"
          >
            GPS
          </button>
        </div>
      </div>

      <!-- 3B. Penyedia Jasa, Konsultan Pengawas & Pejabat Sistem [Oultra29] -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
        <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <p class="font-bold text-slate-800 uppercase text-[11px]">Penyedia Jasa (CV/PT)</p>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Perusahaan (CV/PT)</label>
            <input
              v-model="form.namaPenyediaJasa"
              type="text"
              placeholder="CV / PT Penyedia Jasa"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Direktur</label>
            <input
              v-model="form.namaDirekturPenyedia"
              type="text"
              placeholder="Nama Direktur Penyedia Jasa"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Pelaksana Lapangan</label>
            <input
              v-model="form.namaPelaksanaTeknis"
              type="text"
              placeholder="Nama Pelaksana Lapangan"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Pengawas Lapangan</label>
            <input
              v-model="form.namaPengawasLapangan"
              type="text"
              placeholder="Nama Pengawas Lapangan"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
        </div>

        <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <p class="font-bold text-slate-800 uppercase text-[11px]">Konsultan Pengawas (CV/PT)</p>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Perusahaan (CV/PT)</label>
            <input
              v-model="form.namaKonsultanPengawas"
              type="text"
              placeholder="CV / PT Konsultan Pengawas"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Direktur</label>
            <input
              v-model="form.namaDirekturKonsultan"
              type="text"
              placeholder="Nama Direktur Konsultan Pengawas"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Supervisi Engineering</label>
            <input
              v-model="form.namaSupervisiEngineering"
              type="text"
              placeholder="Nama Supervisi Engineering"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Inspector</label>
            <input
              v-model="form.namaInspector"
              type="text"
              placeholder="Nama Inspector"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
        </div>

        <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <p class="font-bold text-slate-800 uppercase text-[11px]">Pejabat Sesuai Sistem</p>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama PPK (Sistem)</label>
            <input
              :value="pejabatSistemOultra29.namaPpk"
              type="text"
              readonly
              class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-slate-700 font-medium"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama PPTK (Sistem)</label>
            <input
              :value="pejabatSistemOultra29.namaPptk"
              type="text"
              readonly
              class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-slate-700 font-medium"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Pembantu PPTK (Sistem)</label>
            <input
              :value="pejabatSistemOultra29.namaPembantuPptk"
              type="text"
              readonly
              class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-slate-700 font-medium"
            />
          </div>
        </div>
      </div>
      <!-- 4A. FORM DINAMIS: TABEL RAB KONTRAK & REALISASI 10 KOLOM (FRM-DPUPR-KRM-02A) -->
      <LaporanRabProgressSection
        v-show="!isModeTenagaKerja && !isModeLaporanHarian && !isModeLaporanBulanan && !isModeTimeSchedule"
        :api-base-url="props.apiBaseUrl"
        :access-token="props.accessToken"
        :paket-id="form.paketId"
        :kode-bidang="form.kodeBidang"
        :nama-paket-default="form.namaPaket"
        @update:progres-kumulatif="(val: number) => (form.progresFisik = val)"
        @update:detail-realisasi="(items: any[]) => (detailRealisasiItem = items)"
        @update:baris-cetak="(rows: any[]) => (barisRabCetak = rows)"
        @update:metadata-kontrak="(meta: any) => (metadataKontrak = meta)"
      />

      <!-- 4B. FORM DINAMIS: MOBILISASI TENAGA KERJA, BAHAN & PERALATAN (FRM-DPUPR-KRM-02B) -->
      <LaporanTenagaKerjaSection
        v-show="isModeTenagaKerja && !isModeLaporanHarian && !isModeLaporanBulanan && !isModeTimeSchedule"
        :tenaga-kerja-pria="form.tenagaKerjaPria"
        :tenaga-kerja-wanita="form.tenagaKerjaWanita"
        @update:total-pria="(v: number) => (form.tenagaKerjaPria = v)"
        @update:total-wanita="(v: number) => (form.tenagaKerjaWanita = v)"
        :detail-laporan-harian="{ catatanHariIni: catatanHarianKhusus, jamMulai: jamMulaiHarian, jamSelesai: jamSelesaiHarian, cuaca: cuacaHarian, peralatanKerja: peralatanKerjaHarian, tenagaKerja: tenagaKerjaHarian, bahanBangunan: bahanBangunanHarian, namaInspektor: namaInspektorHarian, namaPelaksanaLapangan: namaPelaksanaHarian }"
      @update:detail-tenaga-bahan-alat="(d: any) => (detailTenagaBahanAlat = d)"
      />

      <!-- Form Laporan Bulanan Kemajuan Pekerjaan (Oultra29 - Agregasi 4/5 Minggu = 1 Bulan) -->
      <LaporanBulananSection
        v-show="isModeLaporanBulanan && !isModeLaporanHarian && !isModeTimeSchedule"
        :data-dev-id="'Oultra29'"
        :progres-fisik="Number(form.progresFisik || 0)"
        :nama-paket="form.namaPaket"
        :lokasi-kegiatan="form.lokasiKegiatan"
        :nomor-laporan="form.nomorLaporan"
        :tanggal-laporan="form.tanggalLaporan"
        :nama-pelapor="namaPelapor || ''"
        :nip-pelapor="nipPelapor || ''"
        :nama-kepala-bidang="infoBidangAktif.kepalaBidang"
        :nip-kepala-bidang="infoBidangAktif.nipKabid"
        :baris-rab-cetak="barisRabCetak"
        :metadata-kontrak="metadataKontrak"
        @update:progres-fisik="(val: number) => (form.progresFisik = val)"
        @update:data-bulanan="(payload: any) => { bulananSyncOultra29.payload = payload; }"
      />

      <!-- 4C. FORM DINAMIS: TIME SCHEDULE (Oultra29) -->
      <LaporanTimeScheduleSection
        v-show="isModeTimeSchedule"
        :progres-fisik="Number(form.progresFisik || 0)"
        :nama-paket="form.namaPaket"
        :lokasi-kegiatan="form.lokasiKegiatan"
        :nomor-laporan="form.nomorLaporan"
        :nama-pelapor="namaPelapor"
        :nip-pelapor="nipPelapor"
        :nama-kepala-bidang="infoBidangAktif.kepalaBidang"
        :nip-kepala-bidang="infoBidangAktif.nipKabid"
        :baris-rab-cetak="barisRabCetak"
        :metadata-kontrak="metadataKontrak"
        @update:progres-fisik="(val: number) => (form.progresFisik = val)"
        @update:data-time-schedule="(payload: any) => { timeScheduleSyncOultra29.payload = payload; }"
      />

      <!-- Rincian Laporan Harian (Oultra29) - Tampil di bagian bawah menggantikan form/tabel mingguan bobot -->
      <div
        v-if="isModeLaporanHarian"
        :data-dev-id="'Oultra29'"
        class="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <h4 class="text-xs font-bold uppercase tracking-wide text-slate-800">
            Rincian Laporan Harian (Tenaga Kerja, Bahan Bangunan, Peralatan &amp; Waktu)
          </h4>
          <span class="text-xs text-slate-600">
            Pengesahan Pembantu PPTK: <strong>{{ namaPelapor || "-" }}</strong> ({{ nipPelapor || "-" }})
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Catatan Pada Hari Ini</span>
            <div class="space-y-1" :data-dev-id="'Oultra29'">
              <input
                v-model="tanggalPickerHarian"
                type="date"
                class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <div class="rounded border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                {{ catatanHarianKhusus || "-" }}
              </div>
            </div>
          </label>
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Jam Mulai (WIB)</span>
            <input v-model="jamMulaiHarian" type="time" class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
          </label>
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Jam Selesai (WIB)</span>
            <input v-model="jamSelesaiHarian" type="time" class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
          </label>
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Cuaca</span>
            <select v-model="cuacaHarian" :data-dev-id="'Oultra29'" class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
              <option value="Cerah">Cerah</option>
              <option value="Hujan">Hujan</option>
            </select>
          </label>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="rounded border border-slate-200 bg-white p-3 space-y-2" :data-dev-id="'Oultra29'">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <div class="text-xs font-bold uppercase text-slate-800">Tenaga Kerja</div>
                <span v-if="statusPekerjaHarianOultra29" class="text-[11px] font-medium text-emerald-700">
                  ({{ statusPekerjaHarianOultra29 }})
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  @click="tambahBarisTenagaKerjaOultra29"
                  class="rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800 cursor-pointer"
                >
                  + Baris
                </button>
                <button
                  type="button"
                  @click="simpanTemplateTenagaKerjaOultra29"
                  class="rounded bg-slate-800 hover:bg-slate-700 px-2.5 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  @click="resetTenagaKerjaOultra29"
                  class="rounded border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <table class="w-full border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100">
                  <th class="border border-slate-200 px-2 py-1 text-center w-20">JUMLAH</th>
                  <th class="border border-slate-200 px-2 py-1 text-left">KEAHLIAN</th>
                  <th class="border border-slate-200 px-1.5 py-1 text-center w-8"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="tenagaKerjaHarian.length === 0">
                  <td colspan="3" class="border border-slate-200 px-2 py-3 text-center text-[11px] text-slate-500">
                    Daftar pekerja kosong. Klik <strong>+ Baris</strong> untuk mengisi sesuai bidang &amp; jenis pekerjaan.
                  </td>
                </tr>
                <tr v-for="(tk, idx) in tenagaKerjaHarian" :key="idx">
                  <td class="border border-slate-200 px-1.5 py-1">
                    <input
                      v-model.number="tk.jumlah"
                      type="number"
                      min="0"
                      class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-center text-xs"
                    />
                  </td>
                  <td class="border border-slate-200 px-1.5 py-1">
                    <input
                      v-model="tk.keahlian"
                      type="text"
                      class="w-full rounded border border-slate-300 px-2 py-0.5 text-xs"
                      placeholder="Jenis keahlian sesuai bidang/pekerjaan"
                    />
                  </td>
                  <td class="border border-slate-200 px-1 py-1 text-center">
                    <button
                      type="button"
                      @click="hapusBarisTenagaKerjaOultra29(idx)"
                      class="text-slate-500 hover:text-rose-600 font-bold text-xs cursor-pointer"
                      title="Hapus baris"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="rounded border border-slate-200 bg-white p-3 space-y-2" :data-dev-id="'Oultra29'">
            <div class="flex items-center justify-between gap-2">
              <div class="text-xs font-bold uppercase text-slate-800">Bahan Bangunan</div>
              <button
                type="button"
                @click="tambahBarisBahanHarianOultra29"
                class="rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800 cursor-pointer"
              >
                + Tambah Baris
              </button>
            </div>
            <table class="w-full border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100">
                  <th class="border border-slate-200 px-1.5 py-1 text-left">BAHAN MASUK</th>
                  <th class="border border-slate-200 px-1.5 py-1 text-left">DITERIMA</th>
                  <th class="border border-slate-200 px-1.5 py-1 text-left">DITOLAK</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(bh, idx) in bahanBangunanHarian" :key="idx">
                  <td class="border border-slate-200 p-1">
                    <div class="flex items-center gap-1">
                      <input
                        v-model="bh.uraian"
                        type="text"
                        class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                        placeholder="Nama / jenis bahan masuk"
                      />
                      <input
                        v-model="bh.masuk"
                        type="text"
                        class="w-16 shrink-0 rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                        placeholder="Jml"
                      />
                    </div>
                  </td>
                  <td class="border border-slate-200 p-1">
                    <input
                      v-model="bh.diterima"
                      type="text"
                      class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                      placeholder="-"
                    />
                  </td>
                  <td class="border border-slate-200 p-1">
                    <input
                      v-model="bh.ditolak"
                      type="text"
                      class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                      placeholder="-"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="rounded border border-slate-200 bg-white p-3 space-y-2">
            <div class="text-xs font-bold uppercase text-slate-800">Peralatan Kerja &amp; Tanda Tangan</div>
            <label class="block text-xs font-semibold text-slate-700 space-y-1">
              <span>Peralatan Kerja</span>
              <textarea v-model="peralatanKerjaHarian" rows="3" class="w-full rounded border border-slate-300 px-2 py-1 text-xs" />
            </label>
            <label class="block text-xs font-semibold text-slate-700 space-y-1">
              <span>Diperiksa Oleh (Inspektor / Konsultan)</span>
              <input v-model="namaInspektorHarian" type="text" class="w-full rounded border border-slate-300 px-2 py-1 text-xs" placeholder="Nama Lengkap Inspektor" />
            </label>
            <label class="block text-xs font-semibold text-slate-700 space-y-1">
              <span>Dibuat Oleh (Pelaksana Lapangan)</span>
              <input v-model="namaPelaksanaHarian" type="text" class="w-full rounded border border-slate-300 px-2 py-1 text-xs" placeholder="Nama Lengkap Pelaksana Lapangan" />
            </label>
          </div>
        </div>
      </div>

      <!-- 5. Uraian Pelaksanaan & Kendala -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            Uraian Pelaksanaan Pekerjaan
          </label>
          <textarea
            v-model="form.uraianPekerjaan"
            rows="3"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            Kendala Lapangan &amp; Mitigasi
          </label>
          <textarea
            v-model="form.kendalaDanMitigasi"
            rows="3"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
      </div>

      <!-- 6. Sub-komponen Unggah & Galeri Dokumentasi Lapangan -->
      <LaporanDokumentasiSection
        :draft-foto="draftFoto"
        :dokumentasi-list="dokumentasiList"
        :is-uploading-foto="isUploadingFoto"
        :resolve-url-gambar="resolveUrlGambar"
        @pilih-file="unggahFotoDokumentasi"
        @hapus-foto="hapusDokumentasi"
      />
    </section>

    <!-- Sub-komponen Lembar Pratinjau & Cetak Resmi DPUPR (Sinkron 100% dengan Form Input) -->
    <LaporanPrintPreviewSection
      :form="form"
      :info-bidang-aktif="infoBidangAktif"
      :info-template-aktif="infoTemplateAktif"
      :dokumentasi-list="dokumentasiList"
      :nama-pelapor="form.namaPengawasLapangan || props.namaPelapor"
      :nip-pelapor="props.nipPelapor"
      :jabatan-pelapor="props.jabatanPelapor"
      :resolve-url-gambar="resolveUrlGambar"
      :baris-rab-cetak="barisRabCetak"
      :metadata-kontrak="metadataKontrakGabunganOultra29"
      :detail-laporan-harian="detailLaporanHarianGabunganOultra29"
      :detail-tenaga-bahan-alat="detailTenagaBahanAlat"
      :data-bulanan="dataBulananGabunganOultra29"
      :data-time-schedule="dataTimeScheduleGabunganOultra29"
    />
  </div>
</template>






