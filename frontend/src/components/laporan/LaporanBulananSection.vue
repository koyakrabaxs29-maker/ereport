<!-- File: frontend/src/components/laporan/LaporanBulananSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface ItemLaporanBulananOultra29 {
  uraianPekerjaan: string;
  volumeJenisPekerjaan: string;
  nilaiBobotPersen: number;
  tahapPenyelesaianPersen: number;
}

export interface DataLaporanBulananOultra29 {
  kegiatan: string;
  pekerjaan: string;
  bulanKe: string;
  jumlahMingguPeriode?: 4 | 5;
  tanggalPeriodeMulai: string;
  tanggalPeriodeSelesai: string;
  instansi: string;
  kontraktor: string;
  suratPerjanjianKerja: string;
  waktuPelaksanaan: string;
  pekerjaanDimulaiTgl: string;
  pekerjaanSelesaiTgl: string;
  tanggalDokumen: string;
  konsultanPengawas: string;
  namaKonsultan: string;
  jabatanKonsultan: string;
  penyediaJasa: string;
  namaPenyedia: string;
  jabatanPenyedia: string;
  namaPpk: string;
  nipPpk: string;
  items: ItemLaporanBulananOultra29[];
  totalBobot: number;
  totalTingkatPenyelesaian: number;
}

const props = defineProps<{
  progresFisik: number;
  namaPaket: string;
  lokasiKegiatan: string;
  nomorLaporan: string;
  tanggalLaporan: string;
  namaPelapor: string;
  nipPelapor: string;
  namaKepalaBidang: string;
  nipKepalaBidang: string;
  barisRabCetak?: any[];
  metadataKontrak?: Record<string, any> | null;
}>();

const emit = defineEmits<{
  (e: "update:progresFisik", val: number): void;
  (e: "update:dataBulanan", payload: DataLaporanBulananOultra29): void;
}>();

const jumlahMingguPeriode = ref<4 | 5>(4);
const bulanAngka = ref<number>(1);
const romawiBulan = ["I", "II", "III", "IV", "V", "VI"];

const kegiatan = ref(props.lokasiKegiatan || "Pembangunan / Rehabilitasi Prasarana Kabupaten Karimun");
const pekerjaan = ref(props.namaPaket || "");
const bulanKe = ref("I");
const tanggalPeriodeMulai = ref(props.tanggalLaporan || "");
const tanggalPeriodeSelesai = ref(props.tanggalLaporan || "");
const instansi = ref("DPUPR Kabupaten Karimun");
const kontraktor = ref(props.namaPelapor || "CV / PT Penyedia Jasa");
const suratPerjanjianKerja = ref(props.nomorLaporan || "");
const waktuPelaksanaan = ref("180 Hari Kalender");
const pekerjaanDimulaiTgl = ref(props.tanggalLaporan || "");
const pekerjaanSelesaiTgl = ref(props.tanggalLaporan || "");
const tanggalDokumen = ref(props.tanggalLaporan || "");

const konsultanPengawas = ref("KONSULTAN PENGAWAS CV/PT");
const namaKonsultan = ref("Nama Lengkap");
const jabatanKonsultan = ref("Direktur");
const penyediaJasa = ref("CV/PT Penyedia Jasa");
const namaPenyedia = ref(props.namaPelapor || "Nama Lengkap");
const jabatanPenyedia = ref("Direktur");
const namaPpk = ref(props.namaKepalaBidang || "Nama Lengkap");
const nipPpk = ref(props.nipKepalaBidang || "");

const statusSinkron = ref<string>("Menunggu data laporan mingguan");

const buildItemsDariMingguan = (rows: any[], mingguPerBulan: 4 | 5): ItemLaporanBulananOultra29[] => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return [
      {
        uraianPekerjaan: "Pekerjaan Persiapan & Mobilisasi",
        volumeJenisPekerjaan: "1.00 Ls",
        nilaiBobotPersen: 10,
        tahapPenyelesaianPersen: 100,
      },
      {
        uraianPekerjaan: "Pekerjaan Struktur / Fisik Utama",
        volumeJenisPekerjaan: "100.00 M3",
        nilaiBobotPersen: 60,
        tahapPenyelesaianPersen: Number(props.progresFisik || 50),
      },
      {
        uraianPekerjaan: "Pekerjaan Penyelesaian & Perapihan",
        volumeJenisPekerjaan: "1.00 Ls",
        nilaiBobotPersen: 30,
        tahapPenyelesaianPersen: 20,
      },
    ];
  }

  return rows.map((row) => {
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
      uraianPekerjaan: uraian || "Uraian Pekerjaan Mingguan",
      volumeJenisPekerjaan: volumeStr,
      nilaiBobotPersen: Number(bobotKontrak.toFixed(2)),
      tahapPenyelesaianPersen: Number((tahapPersen * (mingguPerBulan === 5 ? 1 : 1)).toFixed(2)),
    };
  });
};

const items = ref<ItemLaporanBulananOultra29[]>(
  buildItemsDariMingguan(props.barisRabCetak || [], jumlahMingguPeriode.value),
);

const sinkronkanDariMingguan = () => {
  bulanKe.value = romawiBulan[bulanAngka.value - 1] || String(bulanAngka.value);

  if (props.metadataKontrak && typeof props.metadataKontrak === "object") {
    if (props.metadataKontrak.namaPaket) pekerjaan.value = String(props.metadataKontrak.namaPaket);
    if (props.metadataKontrak.lokasiKegiatan) kegiatan.value = String(props.metadataKontrak.lokasiKegiatan);
    if (props.metadataKontrak.nomorKontrak) suratPerjanjianKerja.value = String(props.metadataKontrak.nomorKontrak);
    if (props.metadataKontrak.namaKontraktor) {
      kontraktor.value = String(props.metadataKontrak.namaKontraktor);
      penyediaJasa.value = String(props.metadataKontrak.namaKontraktor);
    }
    if (props.metadataKontrak.waktuPelaksanaan) {
      waktuPelaksanaan.value = String(props.metadataKontrak.waktuPelaksanaan);
    }
  } else {
    if (props.namaPaket && !pekerjaan.value) pekerjaan.value = props.namaPaket;
    if (props.lokasiKegiatan && !kegiatan.value) kegiatan.value = props.lokasiKegiatan;
    if (props.nomorLaporan && !suratPerjanjianKerja.value) suratPerjanjianKerja.value = props.nomorLaporan;
  }

  const rows = props.barisRabCetak || [];
  items.value = buildItemsDariMingguan(rows, jumlahMingguPeriode.value);

  if (rows.length > 0) {
    statusSinkron.value = `Tersinkron dari ${rows.length} item RAB mingguan (Periode 1 Bulan = ${jumlahMingguPeriode.value} Minggu)`;
  } else {
    statusSinkron.value = `Menunggu item RAB mingguan (Aturan: ${jumlahMingguPeriode.value} Minggu = 1 Bulan)`;
  }
};

watch(
  () => [
    props.namaPaket,
    props.lokasiKegiatan,
    props.nomorLaporan,
    props.tanggalLaporan,
    props.namaPelapor,
    props.namaKepalaBidang,
    props.nipKepalaBidang,
    props.metadataKontrak,
  ],
  () => {
    if (props.namaPaket) pekerjaan.value = props.namaPaket;
    if (props.lokasiKegiatan) kegiatan.value = props.lokasiKegiatan;
    if (props.nomorLaporan) suratPerjanjianKerja.value = props.nomorLaporan;
    if (props.tanggalLaporan) {
      tanggalPeriodeMulai.value = props.tanggalLaporan;
      tanggalPeriodeSelesai.value = props.tanggalLaporan;
      tanggalDokumen.value = props.tanggalLaporan;
      if (!pekerjaanDimulaiTgl.value) pekerjaanDimulaiTgl.value = props.tanggalLaporan;
      if (!pekerjaanSelesaiTgl.value) pekerjaanSelesaiTgl.value = props.tanggalLaporan;
    }
    if (props.namaPelapor) {
      kontraktor.value = props.namaPelapor;
      namaPenyedia.value = props.namaPelapor;
    }
    if (props.namaKepalaBidang) namaPpk.value = props.namaKepalaBidang;
    if (props.nipKepalaBidang) nipPpk.value = props.nipKepalaBidang;
    sinkronkanDariMingguan();
  },
  { deep: true, immediate: true },
);

watch(
  [() => props.barisRabCetak, jumlahMingguPeriode, bulanAngka],
  () => {
    sinkronkanDariMingguan();
  },
  { deep: true, immediate: true },
);

const hitungTingkatPenyelesaian = (row: ItemLaporanBulananOultra29): number => {
  const bobot = Number(row.nilaiBobotPersen || 0);
  const tahap = Math.min(100, Math.max(0, Number(row.tahapPenyelesaianPersen || 0)));
  return Number(((bobot * tahap) / 100).toFixed(2));
};

const totalBobot = computed(() =>
  Number(items.value.reduce((sum, r) => sum + Number(r.nilaiBobotPersen || 0), 0).toFixed(2)),
);

const totalTingkatPenyelesaian = computed(() =>
  Number(items.value.reduce((sum, r) => sum + hitungTingkatPenyelesaian(r), 0).toFixed(2)),
);

const tambahBaris = () => {
  items.value.push({
    uraianPekerjaan: "",
    volumeJenisPekerjaan: "",
    nilaiBobotPersen: 0,
    tahapPenyelesaianPersen: 0,
  });
};

const hapusBaris = (idx: number) => {
  items.value.splice(idx, 1);
};

watch(
  [
    kegiatan, pekerjaan, bulanKe, jumlahMingguPeriode, tanggalPeriodeMulai, tanggalPeriodeSelesai,
    instansi, kontraktor, suratPerjanjianKerja, waktuPelaksanaan,
    pekerjaanDimulaiTgl, pekerjaanSelesaiTgl, tanggalDokumen,
    konsultanPengawas, namaKonsultan, jabatanKonsultan,
    penyediaJasa, namaPenyedia, jabatanPenyedia, namaPpk, nipPpk,
    items, totalBobot, totalTingkatPenyelesaian,
  ],
  () => {
    const fisik = Math.min(100, Math.max(0, totalTingkatPenyelesaian.value));
    emit("update:progresFisik", fisik);
    emit("update:dataBulanan", {
      kegiatan: kegiatan.value,
      pekerjaan: pekerjaan.value,
      bulanKe: bulanKe.value,
      jumlahMingguPeriode: jumlahMingguPeriode.value,
      tanggalPeriodeMulai: tanggalPeriodeMulai.value,
      tanggalPeriodeSelesai: tanggalPeriodeSelesai.value,
      instansi: instansi.value,
      kontraktor: kontraktor.value,
      suratPerjanjianKerja: suratPerjanjianKerja.value,
      waktuPelaksanaan: waktuPelaksanaan.value,
      pekerjaanDimulaiTgl: pekerjaanDimulaiTgl.value,
      pekerjaanSelesaiTgl: pekerjaanSelesaiTgl.value,
      tanggalDokumen: tanggalDokumen.value,
      konsultanPengawas: konsultanPengawas.value,
      namaKonsultan: namaKonsultan.value,
      jabatanKonsultan: jabatanKonsultan.value,
      penyediaJasa: penyediaJasa.value,
      namaPenyedia: namaPenyedia.value,
      jabatanPenyedia: jabatanPenyedia.value,
      namaPpk: namaPpk.value,
      nipPpk: nipPpk.value,
      items: items.value,
      totalBobot: totalBobot.value,
      totalTingkatPenyelesaian: fisik,
    });
  },
  { deep: true, immediate: true },
);
</script>

<template>
  <div :data-dev-id="'Oultra29'" class="border border-slate-300 rounded-[4px] bg-white p-4 space-y-4 text-xs text-slate-900">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 pb-2.5">
      <div>
        <span class="text-[11px] font-mono uppercase font-bold text-blue-900">Format Standar • FRM-DPUPR-KRM-03</span>
        <h3 class="text-sm font-extrabold uppercase">Laporan Bulanan Kemajuan Pekerjaan</h3>
        <p class="text-[11px] text-slate-600 mt-0.5">{{ statusSinkron }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <label class="flex items-center gap-1.5 px-2 py-1 rounded-[4px] border border-slate-300 bg-slate-50 font-semibold">
          <span>Bulan:</span>
          <select v-model.number="bulanAngka" class="bg-white border border-slate-300 rounded px-1.5 py-0.5 font-bold">
            <option :value="1">Bulan I (Ke-1)</option>
            <option :value="2">Bulan II (Ke-2)</option>
            <option :value="3">Bulan III (Ke-3)</option>
            <option :value="4">Bulan IV (Ke-4)</option>
            <option :value="5">Bulan V (Ke-5)</option>
            <option :value="6">Bulan VI (Ke-6)</option>
          </select>
        </label>
        <label class="flex items-center gap-1.5 px-2 py-1 rounded-[4px] border border-slate-300 bg-slate-50 font-semibold">
          <span>Siklus:</span>
          <select v-model.number="jumlahMingguPeriode" class="bg-white border border-slate-300 rounded px-1.5 py-0.5 font-bold">
            <option :value="4">4 Minggu = 1 Bulan</option>
            <option :value="5">5 Minggu = 1 Bulan</option>
          </select>
        </label>
        <span class="px-2.5 py-1 rounded-[4px] bg-slate-800 text-white font-bold">Bobot: {{ totalBobot }}%</span>
        <span class="px-2.5 py-1 rounded-[4px] bg-blue-900 text-white font-bold">Penyelesaian: {{ totalTingkatPenyelesaian }}%</span>
        <button type="button" @click="sinkronkanDariMingguan" class="px-2.5 py-1 rounded-[4px] border border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 font-bold cursor-pointer">Sinkron Mingguan</button>
              </div>
    </div>

    <div :data-dev-id="'Oultra29'" class="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
      <div>
        <span class="font-semibold text-slate-900">Data pekerjaan & tanggal otomatis dari input PPK/Paket:</span>
        <span class="ml-1 font-medium text-blue-900">{{ pekerjaan || '-' }}</span>
        <span class="mx-1.5 text-slate-400">•</span>
        <span>{{ kegiatan || '-' }}</span>
        <span v-if="tanggalPeriodeSelesai" class="mx-1.5 text-slate-400">•</span>
        <span v-if="tanggalPeriodeSelesai">Tgl: {{ tanggalPeriodeSelesai }}</span>
      </div>
      <div class="text-slate-600">
        Progres bulanan dihitung otomatis dari laporan mingguan kemajuan pekerjaan
      </div>
    </div>


  </div>
</template>