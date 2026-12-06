<!-- File: frontend/src/components/laporan/LaporanTenagaKerjaSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useLaporanStoreOultra29 } from "../../stores/useLaporanStore";

export type HariKerjaOultra29 =
  | "SENIN"
  | "SELASA"
  | "RABU"
  | "KAMIS"
  | "JUMAT"
  | "SABTU"
  | "MINGGU";

export interface BarisTenagaKerjaOultra29 {
  kode?: string;
  jabatan: string;
  pria: number;
  wanita: number;
  keterangan: string;
  jamKerja?: number;
  harian?: Record<HariKerjaOultra29, number>;
}

export interface BarisBahanAlatOultra29 {
  jenis: "BAHAN" | "PERALATAN";
  nama: string;
  satuan: string;
  jumlah: number;
  kondisi: string;
}

const HARI_URUTAN: HariKerjaOultra29[] = [
  "SENIN",
  "SELASA",
  "RABU",
  "KAMIS",
  "JUMAT",
  "SABTU",
  "MINGGU",
];

const LABEL_HARI: Record<HariKerjaOultra29, string> = {
  SENIN: "SENIN",
  SELASA: "SELASA",
  RABU: "RABU",
  KAMIS: "KAMIS",
  JUMAT: "JUM'AT",
  SABTU: "SABTU",
  MINGGU: "MINGGU",
};

const buatKosongHari = (): Record<HariKerjaOultra29, number> => ({
  SENIN: 0,
  SELASA: 0,
  RABU: 0,
  KAMIS: 0,
  JUMAT: 0,
  SABTU: 0,
  MINGGU: 0,
});

const props = defineProps<{
  tenagaKerjaPria: number;
  tenagaKerjaWanita: number;
  paketId?: string;
  kodeBidang?: string;
  namaPaket?: string;
  tanggalLaporan?: string;
  metadataKontrak?: Record<string, any> | null;
  detailLaporanHarian?: Record<string, any> | null;
}>();

const emit = defineEmits<{
  (e: "update:totalPria", val: number): void;
  (e: "update:totalWanita", val: number): void;
  (
    e: "update:detailTenagaBahanAlat",
    payload: {
      daftarTenaga: BarisTenagaKerjaOultra29[];
      daftarBahanAlat: BarisBahanAlatOultra29[];
    },
  ): void;
}>();

const laporanStore = useLaporanStoreOultra29();

const mingguKe = ref<number>(1);
const bulanKe = ref<number>(1);
const tanggalMulai = ref<string>(props.tanggalLaporan || "2026-11-30");
const tanggalSelesai = ref<string>("2026-12-06");
const cuacaHarianMingguan = ref<Record<HariKerjaOultra29, "BAIK" | "HUJAN" | "-">>({
  SENIN: "-",
  SELASA: "-",
  RABU: "-",
  KAMIS: "-",
  JUMAT: "-",
  SABTU: "-",
  MINGGU: "-",
});
const jamKerjaHarianMingguan = ref<Record<HariKerjaOultra29, number>>(buatKosongHari());
const catatanSinkronHarian = ref<string>("");

const buatBarisStandarNaker = (): BarisTenagaKerjaOultra29[] => [
  { kode: "2.", jabatan: "PELAKSANA", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "3.", jabatan: "MANDOR", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "4.", jabatan: "KEPALA TUKANG", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "5.", jabatan: "TUKANG BATU", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "6.", jabatan: "TUKANG KAYU", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "7.", jabatan: "TUKANG BESI", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "8.", jabatan: "TUKANG CAT", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "9.", jabatan: "PEKERJA", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "10.", jabatan: "PENJAGA", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
  { kode: "11.", jabatan: "INSTALATUR", pria: 0, wanita: 0, keterangan: "Laporan Harian", jamKerja: 0, harian: buatKosongHari() },
];

const daftarTenaga = ref<BarisTenagaKerjaOultra29[]>(buatBarisStandarNaker());

const daftarBahanAlat = ref<BarisBahanAlatOultra29[]>([
  {
    jenis: "PERALATAN",
    nama: "Peralatan & Tenaga Kerja Sesuai Laporan Harian",
    satuan: "Hari Kerja",
    jumlah: 7,
    kondisi: "Tersinkron Laporan Harian",
  },
]);

function deteksiHariDariTanggal(tglInput: any): HariKerjaOultra29 | null {
  if (!tglInput) return null;
  const d = new Date(String(tglInput));
  if (Number.isNaN(d.getTime())) return null;
  const day = d.getDay();
  const map: Record<number, HariKerjaOultra29> = {
    1: "SENIN",
    2: "SELASA",
    3: "RABU",
    4: "KAMIS",
    5: "JUMAT",
    6: "SABTU",
    0: "MINGGU",
  };
  return map[day] ?? null;
}

function normalisasiNamaJabatan(label: string): string {
  const s = String(label || "").trim().toUpperCase();
  if (!s) return "";
  if (s.includes("INSTALATUR")) return "INSTALATUR";
  if (s.includes("PENJAGA") || s.includes("KEAMANAN") || s.includes("SATPAM")) return "PENJAGA";
  if (s.includes("KEPALA TUKANG") || s.includes("KA TUKANG")) return "KEPALA TUKANG";
  if (s.includes("MANDOR")) return "MANDOR";
  if (s.includes("PELAKSANA") || s.includes("SITE MANAGER")) return "PELAKSANA";
  if (s.includes("TUKANG BATU") || s.includes("BATU")) return "TUKANG BATU";
  if (s.includes("TUKANG KAYU") || s.includes("KAYU")) return "TUKANG KAYU";
  if (s.includes("TUKANG BESI") || s.includes("BESI")) return "TUKANG BESI";
  if (s.includes("TUKANG CAT") || s.includes("CAT")) return "TUKANG CAT";
  if (s.includes("PEKERJA") || s.includes("PEMBANTU") || s.includes("TENAGA KERJA")) return "PEKERJA";
  return s;
}

function hitungJamKerjaDariLaporan(lap: any): number {
  const d = lap?.detailLaporanHarian || lap?.dataTemplateSpesifik?.detailLaporanHarian || {};
  const mulai = String(d?.jamMulai || props.detailLaporanHarian?.jamMulai || "");
  const selesai = String(d?.jamSelesai || props.detailLaporanHarian?.jamSelesai || "");
  if (mulai.includes(":") && selesai.includes(":")) {
    const [jm, mm] = mulai.split(":").map(Number);
    const [js, ms] = selesai.split(":").map(Number);
    if (!Number.isNaN(jm) && !Number.isNaN(js)) {
      const selisih = (js + (ms || 0) / 60) - (jm + (mm || 0) / 60);
      if (selisih > 0 && selisih <= 24) return Number(selisih.toFixed(1));
    }
  }
  return Number(d?.jumlahJamKerja || 8);
}

function deteksiCuaca(lap: any): "BAIK" | "HUJAN" | "-" {
  const d = lap?.detailLaporanHarian || lap?.dataTemplateSpesifik?.detailLaporanHarian || {};
  const c = String(d?.cuaca || props.detailLaporanHarian?.cuaca || "").trim().toUpperCase();
  if (!c) return "-";
  if (c.includes("HUJAN") || c.includes("GERIMIS") || c.includes("BADAI")) return "HUJAN";
  return "BAIK";
}

function bacaDraftTenagaLocalStorage(): Array<{ keahlian: string; jumlah: number }> {
  if (typeof window === "undefined") return [];
  try {
    const bidang = String(props.kodeBidang || props.metadataKontrak?.kodeBidang || "UMUM")
      .trim()
      .toUpperCase();
    const paket = String(props.paketId || props.namaPaket || "DEFAULT")
      .trim()
      .toUpperCase();
    const raw = window.localStorage.getItem(`ereport_oultra29_tenaga_kerja_${bidang}_${paket}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sinkronkanDariLaporanHarian() {
  const barisBaru = buatBarisStandarNaker();
  const cuacaBaru: Record<HariKerjaOultra29, "BAIK" | "HUJAN" | "-"> = {
    SENIN: "-",
    SELASA: "-",
    RABU: "-",
    KAMIS: "-",
    JUMAT: "-",
    SABTU: "-",
    MINGGU: "-",
  };
  const jamBaru = buatKosongHari();

  const daftarSemua = Array.isArray(laporanStore.state.daftarLaporan)
    ? laporanStore.state.daftarLaporan
    : [];

  const tglAwalMs = tanggalMulai.value ? new Date(`${tanggalMulai.value}T00:00:00`).getTime() : NaN;
  const tglAkhirMs = tanggalSelesai.value ? new Date(`${tanggalSelesai.value}T23:59:59`).getTime() : NaN;

  const laporanHarianCocok = daftarSemua.filter((lap: any) => {
    const jenis = String(lap?.jenisLaporan || lap?.jenisTemplate || "").toUpperCase();
    const isHarian = jenis.includes("HARIAN");
    if (!isHarian) return false;
    if (props.paketId && lap?.paketId && String(lap.paketId) !== String(props.paketId)) {
      return false;
    }
    const tglLap = lap?.tanggalLaporan || lap?.tanggal || lap?.createdAt;
    if (!tglLap) return true;
    const ms = new Date(String(tglLap)).getTime();
    if (Number.isNaN(ms)) return true;
    if (!Number.isNaN(tglAwalMs) && ms < tglAwalMs) return false;
    if (!Number.isNaN(tglAkhirMs) && ms > tglAkhirMs) return false;
    return true;
  });

  let jumlahHariTersinkron = 0;

  for (const lap of laporanHarianCocok as any[]) {
    const tglLap = lap?.tanggalLaporan || lap?.tanggal || lap?.createdAt;
    const hari = deteksiHariDariTanggal(tglLap) || "SENIN";
    jumlahHariTersinkron += 1;

    cuacaBaru[hari] = deteksiCuaca(lap);
    jamBaru[hari] = hitungJamKerjaDariLaporan(lap);

    const rincianHarian =
      lap?.detailLaporanHarian?.tenagaKerja ||
      lap?.dataTemplateSpesifik?.detailLaporanHarian?.tenagaKerja ||
      lap?.tenagaKerja ||
      [];

    if (Array.isArray(rincianHarian) && rincianHarian.length > 0) {
      for (const item of rincianHarian) {
        const namaNormal = normalisasiNamaJabatan(item?.keahlian || item?.jabatan || "PEKERJA");
        const jumlahOrang = Number(item?.jumlah ?? item?.pria ?? 0) || 0;
        if (!namaNormal || jumlahOrang <= 0) continue;

        let target = barisBaru.find((b) => b.jabatan === namaNormal);
        if (!target) {
          target = {
            kode: `${barisBaru.length + 2}.`,
            jabatan: namaNormal,
            pria: 0,
            wanita: 0,
            keterangan: "Laporan Harian",
            jamKerja: jamBaru[hari],
            harian: buatKosongHari(),
          };
          barisBaru.push(target);
        }
        if (!target.harian) target.harian = buatKosongHari();
        target.harian[hari] = Number(target.harian[hari] || 0) + jumlahOrang;
        target.jamKerja = jamBaru[hari];
      }
    } else {
      const totalOrangHarian = Number(lap?.jumlahTenagaKerja || 0) || 0;
      if (totalOrangHarian > 0) {
        const pekerjaRow = barisBaru.find((b) => b.jabatan === "PEKERJA")!;
        if (!pekerjaRow.harian) pekerjaRow.harian = buatKosongHari();
        pekerjaRow.harian[hari] = Number(pekerjaRow.harian[hari] || 0) + totalOrangHarian;
        pekerjaRow.jamKerja = jamBaru[hari];
      }
    }
  }

  // Fallback data tenaga kerja harian aktif/tersimpan bila belum ada laporan harian tersubmit pada rentang tanggal
  if (jumlahHariTersinkron === 0) {
    const aktifHarian =
      Array.isArray(props.detailLaporanHarian?.tenagaKerja) &&
      props.detailLaporanHarian.tenagaKerja.length > 0
        ? props.detailLaporanHarian.tenagaKerja
        : bacaDraftTenagaLocalStorage();

    if (aktifHarian.length > 0) {
      const hariAcuan = deteksiHariDariTanggal(props.tanggalLaporan || tanggalMulai.value) || "SENIN";
      const jamAcuan = hitungJamKerjaDariLaporan({ detailLaporanHarian: props.detailLaporanHarian });
      cuacaBaru[hariAcuan] = deteksiCuaca({ detailLaporanHarian: props.detailLaporanHarian });
      jamBaru[hariAcuan] = jamAcuan;

      for (const item of aktifHarian) {
        const namaNormal = normalisasiNamaJabatan(item?.keahlian || item?.jabatan || "PEKERJA");
        const jumlahOrang = Number(item?.jumlah ?? item?.pria ?? 0) || 0;
        if (!namaNormal || jumlahOrang <= 0) continue;
        let target = barisBaru.find((b) => b.jabatan === namaNormal);
        if (!target) {
          target = {
            kode: `${barisBaru.length + 2}.`,
            jabatan: namaNormal,
            pria: 0,
            wanita: 0,
            keterangan: "Draft/Harian Aktif",
            jamKerja: jamAcuan,
            harian: buatKosongHari(),
          };
          barisBaru.push(target);
        }
        if (!target.harian) target.harian = buatKosongHari();
        target.harian[hariAcuan] = Number(target.harian[hariAcuan] || 0) + jumlahOrang;
        target.jamKerja = jamAcuan;
      }
      catatanSinkronHarian.value = `Tersinkron dari data tenaga kerja harian aktif (${HARI_URUTAN.find((h) => h === hariAcuan)})`;
    } else {
      catatanSinkronHarian.value = "Belum ada data Laporan Harian pada rentang minggu ini";
    }
  } else {
    catatanSinkronHarian.value = `Tersinkron otomatis dari ${laporanHarianCocok.length} Laporan Harian`;
  }

  for (const row of barisBaru) {
    const h = row.harian || buatKosongHari();
    const totalHari = HARI_URUTAN.reduce((sum, hari) => sum + Number(h[hari] || 0), 0);
    row.pria = totalHari;
    row.wanita = 0;
  }

  cuacaHarianMingguan.value = cuacaBaru;
  jamKerjaHarianMingguan.value = jamBaru;
  daftarTenaga.value = barisBaru;
}

const totalPerHari = computed(() => {
  const hasil = buatKosongHari();
  for (const hari of HARI_URUTAN) {
    hasil[hari] = daftarTenaga.value.reduce(
      (sum, row) => sum + Number(row.harian?.[hari] || 0),
      0,
    );
  }
  return hasil;
});

const totalJamKerjaMingguan = computed(() =>
  HARI_URUTAN.reduce((sum, hari) => sum + Number(jamKerjaHarianMingguan.value[hari] || 0), 0),
);

const totalTenagaMingguan = computed(() =>
  daftarTenaga.value.reduce(
    (sum, row) => sum + Number(row.pria || 0) + Number(row.wanita || 0),
    0,
  ),
);

const rekapTenaga = computed(() =>
  daftarTenaga.value.reduce(
    (acc, r) => {
      acc.pria += Number(r.pria || 0);
      acc.wanita += Number(r.wanita || 0);
      return acc;
    },
    { pria: 0, wanita: 0 },
  ),
);

watch(
  [
    () => props.paketId,
    () => props.tanggalLaporan,
    tanggalMulai,
    tanggalSelesai,
    () => laporanStore.state.daftarLaporan.length,
    () => props.detailLaporanHarian?.tenagaKerja,
  ],
  () => {
    sinkronkanDariLaporanHarian();
  },
  { immediate: true, deep: true },
);

watch(
  [daftarTenaga, daftarBahanAlat, mingguKe, bulanKe, tanggalMulai, tanggalSelesai, cuacaHarianMingguan, jamKerjaHarianMingguan],
  () => {
    emit("update:totalPria", rekapTenaga.value.pria);
    emit("update:totalWanita", rekapTenaga.value.wanita);
    emit("update:detailTenagaBahanAlat", {
      daftarTenaga: daftarTenaga.value,
      daftarBahanAlat: daftarBahanAlat.value,
      mingguKe: mingguKe.value,
      bulanKe: bulanKe.value,
      tanggalMulai: tanggalMulai.value,
      tanggalSelesai: tanggalSelesai.value,
      cuacaHarian: cuacaHarianMingguan.value,
      jamKerjaHarian: jamKerjaHarianMingguan.value,
    } as any);
  },
  { deep: true, immediate: true },
);

const namaKegiatan = computed(
  () => props.metadataKontrak?.namaKegiatan || "PEMBANGUNAN DRAINASE KABUPATEN KARIMUN",
);
const namaPekerjaan = computed(
  () => props.metadataKontrak?.namaPekerjaan || props.namaPaket || "-",
);
const namaPelaksana = computed(
  () => props.metadataKontrak?.namaPenyediaJasa || "-",
);
const nomorSpk = computed(
  () => props.metadataKontrak?.nomorSpkKontrak || "-",
);
const tanggalSpk = computed(
  () => props.metadataKontrak?.tanggalSpkKontrak || "-",
);
const waktuPelaksanaan = computed(
  () => props.metadataKontrak?.waktuPelaksanaan || "-",
);
const tanggalMulaiKontrak = computed(
  () => props.metadataKontrak?.tanggalMulai || "-",
);
const tanggalSelesaiKontrak = computed(
  () => props.metadataKontrak?.tanggalSelesai || "-",
);
</script>

<template>
  <div class="border border-slate-900 bg-white p-4 space-y-4 text-[11px] text-slate-900">
    <!-- Toolbar Integrasi Laporan Harian -->
    <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-300">
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-extrabold uppercase text-slate-900">
          LAPORAN MINGGUAN TENAGA KERJA
        </span>
        <span class="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-semibold">
          {{ catatanSinkronHarian }}
        </span>
      </div>
      <div class="flex items-center gap-3">
        <span class="font-bold text-slate-800">
          Total Orang-Hari: {{ totalTenagaMingguan }} | Jam Kerja: {{ totalJamKerjaMingguan }} Jam
        </span>
        <button
          type="button"
          @click="sinkronkanDariLaporanHarian"
          class="px-2.5 py-1 rounded border border-slate-800 bg-slate-900 text-white hover:bg-slate-800 font-bold text-[10px] cursor-pointer"
        >
          Sinkron Laporan Harian
        </button>
      </div>
    </div>

    <!-- Header Dokumen Sesuai Format Mingguan Naker -->
    <div class="border border-slate-900">
      <div class="grid grid-cols-1 md:grid-cols-2 border-b border-slate-900">
        <div class="p-2.5 md:border-r border-slate-900 space-y-1">
          <div class="grid grid-cols-[95px_10px_1fr] gap-1">
            <span class="font-bold">KEGIATAN</span>
            <span>:</span>
            <span class="font-semibold uppercase">{{ namaKegiatan }}</span>
          </div>
        </div>
        <div class="p-2.5 text-center font-extrabold uppercase tracking-wide flex items-center justify-center">
          LAPORAN MINGGUAN TENAGA KERJA
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 border-b border-slate-900">
        <div class="p-2.5 md:border-r border-slate-900">
          <div class="grid grid-cols-[95px_10px_1fr] gap-1">
            <span class="font-bold">PEKERJAAN</span>
            <span>:</span>
            <span class="font-semibold uppercase">{{ namaPekerjaan }}</span>
          </div>
        </div>
        <div class="p-2.5 space-y-1">
          <div class="grid grid-cols-[105px_10px_1fr] items-center gap-1">
            <span class="font-bold">MINGGU KE</span>
            <span>:</span>
            <input
              v-model.number="mingguKe"
              type="number"
              min="1"
              class="w-20 px-1.5 py-0.5 border border-slate-400 rounded-[2px]"
            />
          </div>
          <div class="grid grid-cols-[105px_10px_1fr] items-center gap-1">
            <span class="font-bold">BULAN KE</span>
            <span>:</span>
            <input
              v-model.number="bulanKe"
              type="number"
              min="1"
              class="w-20 px-1.5 py-0.5 border border-slate-400 rounded-[2px]"
            />
          </div>
          <div class="grid grid-cols-[105px_10px_1fr] items-center gap-1">
            <span class="font-bold">TANGGAL</span>
            <span>:</span>
            <input
              v-model="tanggalMulai"
              type="date"
              class="w-36 px-1.5 py-0.5 border border-slate-400 rounded-[2px]"
            />
          </div>
          <div class="grid grid-cols-[105px_10px_1fr] items-center gap-1">
            <span class="font-bold">S/D TANGGAL</span>
            <span>:</span>
            <input
              v-model="tanggalSelesai"
              type="date"
              class="w-36 px-1.5 py-0.5 border border-slate-400 rounded-[2px]"
            />
          </div>
        </div>
      </div>

      <!-- Identitas Kontrak -->
      <div class="p-2.5 space-y-1 text-[10px]">
        <div class="grid grid-cols-[175px_10px_1fr] gap-1">
          <span class="font-bold uppercase">DEPARTEMEN / INSTANSI</span>
          <span>:</span>
          <span class="uppercase">DINAS PEKERJAAN UMUM KAB. KARIMUN</span>
        </div>
        <div class="grid grid-cols-[175px_10px_1fr] gap-1">
          <span class="font-bold uppercase">PELAKSANA</span>
          <span>:</span>
          <span class="uppercase">{{ namaPelaksana }}</span>
        </div>
        <div class="grid grid-cols-[175px_10px_1fr_auto_1fr] gap-1 items-center">
          <span class="font-bold uppercase">SURAT PERINTAH KERJA</span>
          <span>:</span>
          <span class="uppercase">{{ nomorSpk }}</span>
          <span class="font-bold px-2">Tgl.</span>
          <span class="uppercase">{{ tanggalSpk }}</span>
        </div>
        <div class="grid grid-cols-[175px_10px_1fr] gap-1">
          <span class="font-bold uppercase">WAKTU PELAKSANAAN</span>
          <span>:</span>
          <span class="uppercase">{{ waktuPelaksanaan }}</span>
        </div>
        <div class="grid grid-cols-[175px_10px_1fr] gap-1">
          <span class="font-bold uppercase">PEKERJAAN DIMULAI TGL</span>
          <span>:</span>
          <span class="uppercase">{{ tanggalMulaiKontrak }}</span>
        </div>
        <div class="grid grid-cols-[175px_10px_1fr] gap-1">
          <span class="font-bold uppercase">PEKERJAAN SELESAI TGL</span>
          <span>:</span>
          <span class="uppercase">{{ tanggalSelesaiKontrak }}</span>
        </div>
      </div>
    </div>

    <!-- Tabel Matriks Harian Tenaga Kerja (Sinkron dengan Laporan Harian) -->
    <div class="overflow-x-auto border border-slate-900">
      <table class="w-full border-collapse text-[10px]">
        <thead>
          <tr>
            <th rowspan="2" class="p-1.5 border border-slate-900 w-10 text-center">NO.</th>
            <th rowspan="2" class="p-1.5 border border-slate-900 text-left min-w-[165px]">HARI</th>
            <th
              v-for="hari in HARI_URUTAN"
              :key="hari"
              class="p-1.5 border border-slate-900 text-center min-w-[68px]"
            >
              {{ LABEL_HARI[hari] }}
            </th>
            <th rowspan="2" class="p-1.5 border border-slate-900 text-center min-w-[75px]">JUMLAH</th>
          </tr>
          <tr>
            <th
              v-for="hari in HARI_URUTAN"
              :key="`cuaca-${hari}`"
              class="p-1 border border-slate-900 text-center font-semibold"
            >
              <div>CUACA</div>
              <div class="text-[9px] text-slate-700">
                {{ cuacaHarianMingguan[hari] === "HUJAN" ? "HUJAN" : cuacaHarianMingguan[hari] === "BAIK" ? "BAIK" : "BAIK / HUJAN" }}
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <!-- Baris 1: Jumlah Jam Kerja -->
          <tr class="font-semibold bg-slate-50/70">
            <td class="p-1.5 border border-slate-900 text-center">1.</td>
            <td class="p-1.5 border border-slate-900">JUMLAH JAM KERJA</td>
            <td
              v-for="hari in HARI_URUTAN"
              :key="`jam-${hari}`"
              class="p-1.5 border border-slate-900 text-center"
            >
              {{ jamKerjaHarianMingguan[hari] || 0 }}
            </td>
            <td class="p-1.5 border border-slate-900 text-center font-bold">
              {{ totalJamKerjaMingguan }}
            </td>
          </tr>

          <!-- Baris 2 s.d. 11: Tenaga Kerja Tersinkron Laporan Harian -->
          <tr v-for="(row, idx) in daftarTenaga" :key="row.jabatan + idx">
            <td class="p-1.5 border border-slate-900 text-center">
              {{ row.kode || `${idx + 2}.` }}
            </td>
            <td class="p-1.5 border border-slate-900 font-medium">
              {{ row.jabatan }}
            </td>
            <td
              v-for="hari in HARI_URUTAN"
              :key="`val-${idx}-${hari}`"
              class="p-1.5 border border-slate-900 text-center"
            >
              {{ Number(row.harian?.[hari] || 0) }}
            </td>
            <td class="p-1.5 border border-slate-900 text-center font-bold">
              {{ Number(row.pria || 0) + Number(row.wanita || 0) }}
            </td>
          </tr>

          <!-- Baris Jumlah Total -->
          <tr class="font-extrabold bg-slate-100">
            <td class="p-1.5 border border-slate-900"></td>
            <td class="p-1.5 border border-slate-900">JUMLAH</td>
            <td
              v-for="hari in HARI_URUTAN"
              :key="`sum-${hari}`"
              class="p-1.5 border border-slate-900 text-center"
            >
              {{ totalPerHari[hari] }}
            </td>
            <td class="p-1.5 border border-slate-900 text-center">
              {{ totalTenagaMingguan }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Blok Tanda Tangan Sesuai Format Mingguan Naker -->
    <div class="pt-3 space-y-8 text-[10px]">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
        <div class="space-y-12">
          <div class="font-bold uppercase leading-tight">
            PEMBANTU PEJABAT PELAKSANA<br />TEKNIS KEGIATAN
          </div>
          <div class="space-y-0.5">
            <div class="font-bold underline">
              {{ metadataKontrak?.namaPembantuPptk || "........................." }}
            </div>
            <div>NIP. {{ metadataKontrak?.nipPembantuPptk || "..............." }}</div>
          </div>
        </div>
        <div class="space-y-12">
          <div class="font-bold uppercase leading-tight">
            DIBUAT OLEH,<br />{{ namaPelaksana }}
          </div>
          <div class="space-y-0.5">
            <div class="font-bold underline uppercase">
              {{ metadataKontrak?.namaPelaksanaTeknis || "NAMA LENGKAP" }}
            </div>
            <div>Pelaksana Lapangan</div>
          </div>
        </div>
      </div>

      <div class="text-center space-y-12 pt-2">
        <div class="font-bold uppercase leading-tight">
          DISETUJUI OLEH,<br />PEJABAT PELAKSANA TEKNIS KEGIATAN
        </div>
        <div class="space-y-0.5">
          <div class="font-bold underline">
            {{ metadataKontrak?.namaPptk || "........................." }}
          </div>
          <div>NIP. {{ metadataKontrak?.nipPptk || "...................." }}</div>
        </div>
      </div>
    </div>
  </div>
</template>