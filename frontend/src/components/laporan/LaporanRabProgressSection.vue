<!-- File: frontend/src/components/laporan/LaporanRabProgressSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import RabItemTableOultra29 from "./RabItemTableOultra29.vue";
import RabMetadataFormOultra29 from "./RabMetadataFormOultra29.vue";
import {
  bulatkan2DesimalOultra29,
  bulatkanRupiahOultra29,
  DEVELOPER_ID_OULTRA29,
  formatRupiahOultra29,
  hitungRekapBobotOultra29,
  type BarisKalkulasiRabOultra29,
  type ItemRabInputOultra29,
  type MetadataKontrakOultra29,
} from "./laporanSharedOultra29";

export type {
  BarisKalkulasiRabOultra29,
  ItemRabInputOultra29,
  MetadataKontrakOultra29,
};

interface RiwayatMingguSelesaiOultra29 {
  mingguKe: number;
  bulanKe: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  bobotMingguIni: number;
  totalBobotKumulatif: number;
  snapshotItems: ItemRabInputOultra29[];
}

const props = defineProps<{
  apiBaseUrl: string;
  accessToken: string;
  paketId: string;
  kodeBidang: string;
  namaPaketDefault?: string;
}>();

const emit = defineEmits<{
  (e: "update:progresKumulatif", val: number): void;
  (e: "update:detailRealisasi", items: Array<Record<string, unknown>>): void;
  (e: "update:barisCetak", rows: BarisKalkulasiRabOultra29[]): void;
  (e: "update:metadataKontrak", meta: MetadataKontrakOultra29): void;
}>();

const isSavingRab = ref(false);
const pesanRab = ref("");
const errorRab = ref("");
const riwayatMingguan = ref<RiwayatMingguSelesaiOultra29[]>([]);

const tambahHariIso = (isoDate: string, jumlahHari: number): string => {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + jumlahHari);
  return base.toISOString().slice(0, 10);
};

const metadata = ref<MetadataKontrakOultra29>({
  nomorSpkKontrak: "027/SPK-SDA/DPUPR-KRM/2026",
  tanggalSpkKontrak: "2026-10-15",
  namaKegiatan:
    "Pengelolaan SDA dan Bangunan Pengaman Pantai pada Wilayah Sungai dalam 1 (Satu) Daerah Kabupaten/Kota",
  namaPekerjaan:
    props.namaPaketDefault ||
    "Pekerjaan Normalisasi & Penguatan Tebing Saluran Primer Karimun",
  mingguKe: 1,
  bulanKe: 1,
  tanggalMulai: "2026-11-25",
  tanggalSelesai: "2026-12-01",
  namaPenyediaJasa: "PT/CV (Penyedia Jasa)",
  namaPelaksanaTeknis: "Nama Lengkap",
  namaKonsultanPengawas: "PT/CV",
  namaSupervisiEngineering: "Nama Lengkap",
  namaPptk: "Zulkifli Rahman, ST",
  nipPptk: "198004192005011009",
  nilaiKontrakRab: 0,
});

const items = ref<ItemRabInputOultra29[]>([
  {
    nomorUrut: "1",
    kategoriDivisi: "I. PEKERJAAN PERSIAPAN",
    uraianPekerjaan: "Mobilisasi & Demobilisasi / Papan Nama Proyek",
    satuan: "Bh",
    volumeKontrak: 1.0,
    hargaSatuanKontrak: 15000000,
    volumeMingguIni: 1.0,
    volumeMingguLalu: 0,
  },
  {
    nomorUrut: "2",
    kategoriDivisi: "I. PEKERJAAN PERSIAPAN",
    uraianPekerjaan: "Pengukuran dan Pemasangan Bouwplank",
    satuan: "M'",
    volumeKontrak: 120.5,
    hargaSatuanKontrak: 75000,
    volumeMingguIni: 60.25,
    volumeMingguLalu: 60.25,
    rumusMingguIni: "=120.5/2",
  },
  {
    nomorUrut: "1",
    kategoriDivisi: "II. PEKERJAAN TANAH & KONSTRUKSI",
    uraianPekerjaan: "Galian Tanah Saluran & Pemasangan Bronjong Kawat",
    satuan: "M3",
    volumeKontrak: 250.75,
    hargaSatuanKontrak: 950000,
    volumeMingguIni: 45.0,
    volumeMingguLalu: 80.0,
    rumusMingguIni: "=30*1.5*1",
  },
]);

const totalNilaiKontrak = computed(() =>
  items.value.reduce((acc, it) => {
    const volBulat = bulatkan2DesimalOultra29(it.volumeKontrak);
    const hargaBulat = bulatkanRupiahOultra29(it.hargaSatuanKontrak);
    return acc + bulatkanRupiahOultra29(volBulat * hargaBulat);
  }, 0),
);

const barisKalkulasi = computed<BarisKalkulasiRabOultra29[]>(() => {
  const totalNilai = totalNilaiKontrak.value;
  return items.value.map((it) => {
    const volKontrakBulat = bulatkan2DesimalOultra29(it.volumeKontrak);
    const hargaSatBulat = bulatkanRupiahOultra29(it.hargaSatuanKontrak);
    const jumlahHarga = bulatkanRupiahOultra29(volKontrakBulat * hargaSatBulat);
    const bobotKontrak = totalNilai > 0 ? (jumlahHarga / totalNilai) * 100 : 0;

    const volIni = bulatkan2DesimalOultra29(it.volumeMingguIni);
    const volLalu = bulatkan2DesimalOultra29(it.volumeMingguLalu);
    const bobotIni =
      volKontrakBulat > 0 ? (volIni / volKontrakBulat) * bobotKontrak : 0;
    const bobotLalu =
      volKontrakBulat > 0 ? (volLalu / volKontrakBulat) * bobotKontrak : 0;

    return {
      ...it,
      volumeKontrak: volKontrakBulat,
      volumeKontrakBulat: volKontrakBulat,
      hargaSatuanKontrak: hargaSatBulat,
      jumlahHargaKontrak: jumlahHarga,
      bobotKontrakPersen: bulatkan2DesimalOultra29(bobotKontrak),
      bobotMingguIniPersen: bulatkan2DesimalOultra29(bobotIni),
      bobotMingguLaluPersen: bulatkan2DesimalOultra29(bobotLalu),
      totalVolumeKumulatif: bulatkan2DesimalOultra29(volIni + volLalu),
      totalBobotKumulatifPersen: bulatkan2DesimalOultra29(bobotIni + bobotLalu),
    };
  });
});

const rekapTotal = computed(() =>
  hitungRekapBobotOultra29(barisKalkulasi.value),
);

const muatRabDariServer = async () => {
  if (!props.paketId) return;
  errorRab.value = "";
  try {
    const headers: Record<string, string> = {};
    if (props.accessToken)
      headers.Authorization = `Bearer ${props.accessToken}`;
    const res = await fetch(
      `${props.apiBaseUrl}/api/v1/rab/paket/${encodeURIComponent(props.paketId)}`,
      { headers },
    );
    if (!res.ok) return;
    const json = await res.json();
    const data = json?.data ?? json;
    if (data?.rab) {
      if (data.rab.nomorKontrak)
        metadata.value.nomorSpkKontrak = data.rab.nomorKontrak;
      if (data.rab.tanggalKontrak)
        metadata.value.tanggalSpkKontrak = String(
          data.rab.tanggalKontrak,
        ).slice(0, 10);
    }
    if (Array.isArray(data?.items) && data.items.length > 0) {
      items.value = data.items.map((it: any, i: number) => ({
        id: it.id,
        nomorUrut: it.nomorMataPembayaran || String(i + 1),
        kategoriDivisi: it.kategoriDivisi || "I. PEKERJAAN UTAMA",
        uraianPekerjaan: it.uraianPekerjaan || "",
        satuan: it.satuan || "Unit",
        volumeKontrak: bulatkan2DesimalOultra29(it.volumeKontrak),
        hargaSatuanKontrak: bulatkanRupiahOultra29(it.hargaSatuanKontrak),
        volumeMingguIni: 0,
        volumeMingguLalu: bulatkan2DesimalOultra29(
          it.volumeKumulatifSebelumnya,
        ),
      }));
    }
  } catch {
    // Gunakan draft lokal bila paket belum memiliki RAB di database
  }
};

const simpanRabKontrakKeServer = async () => {
  if (!props.paketId) return;
  isSavingRab.value = true;
  pesanRab.value = "";
  errorRab.value = "";
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (props.accessToken)
      headers.Authorization = `Bearer ${props.accessToken}`;
    const res = await fetch(`${props.apiBaseUrl}/api/v1/rab/paket`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        paketId: props.paketId,
        kodeBidang: props.kodeBidang,
        nomorKontrak: metadata.value.nomorSpkKontrak,
        tanggalKontrak: metadata.value.tanggalSpkKontrak,
        items: items.value.map((it, idx) => ({
          urutan: idx + 1,
          nomorMataPembayaran: it.nomorUrut,
          kategoriDivisi: it.kategoriDivisi,
          uraianPekerjaan: it.uraianPekerjaan,
          satuan: it.satuan,
          volumeKontrak: bulatkan2DesimalOultra29(it.volumeKontrak),
          hargaSatuanKontrak: bulatkanRupiahOultra29(it.hargaSatuanKontrak),
        })),
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok)
      throw new Error(json?.message || `Gagal menyimpan RAB (${res.status})`);
    pesanRab.value =
      "Data RAB Kontrak & SPK (hasil koreksi aritmatik) berhasil disimpan ke server.";
    await muatRabDariServer();
  } catch (err: any) {
    errorRab.value =
      err?.message || "Gagal menyimpan data RAB Kontrak ke server.";
  } finally {
    isSavingRab.value = false;
  }
};

// Submit / Selesai Minggu Berjalan & Buka Lembar Baru Minggu Berikutnya sampai 100% (Oultra29)
const submitDanLanjutMingguBerikutnya = () => {
  errorRab.value = "";
  const mingguSelesai = Number(metadata.value.mingguKe || 1);
  const totalKumulatif = bulatkan2DesimalOultra29(rekapTotal.value.totalBobot);

  // Simpan arsip laporan minggu yang diselesaikan
  const idxArsip = riwayatMingguan.value.findIndex(
    (r) => r.mingguKe === mingguSelesai,
  );
  const dataArsip: RiwayatMingguSelesaiOultra29 = {
    mingguKe: mingguSelesai,
    bulanKe: Number(metadata.value.bulanKe || 1),
    tanggalMulai: metadata.value.tanggalMulai,
    tanggalSelesai: metadata.value.tanggalSelesai,
    bobotMingguIni: bulatkan2DesimalOultra29(rekapTotal.value.bobotIni),
    totalBobotKumulatif: totalKumulatif,
    snapshotItems: items.value.map((it) => ({ ...it })),
  };
  if (idxArsip >= 0) riwayatMingguan.value[idxArsip] = dataArsip;
  else riwayatMingguan.value.push(dataArsip);

  if (totalKumulatif >= 100) {
    pesanRab.value = `Laporan Mingguan Ke-${mingguSelesai} selesai dengan progres fisik kumulatif 100.00% (Pekerjaan Selesai).`;
    return;
  }

  // Pindahkan volume kumulatif (Minggu Ini + Minggu Lalu) menjadi Minggu Lalu, reset Minggu Ini ke 0
  items.value = items.value.map((it) => {
    const kumulatifBaru = bulatkan2DesimalOultra29(
      Number(it.volumeMingguIni || 0) + Number(it.volumeMingguLalu || 0),
    );
    return {
      ...it,
      volumeMingguLalu: kumulatifBaru,
      rumusMingguLalu: "",
      volumeMingguIni: 0,
      rumusMingguIni: "",
    };
  });

  // Naikkan Minggu Ke +1, hitung Bulan Ke otomatis, dan geser periode +7 hari
  const mingguBaru = mingguSelesai + 1;
  metadata.value.mingguKe = mingguBaru;
  metadata.value.bulanKe = Math.max(1, Math.ceil(mingguBaru / 4));
  metadata.value.tanggalMulai = tambahHariIso(metadata.value.tanggalSelesai, 1);
  metadata.value.tanggalSelesai = tambahHariIso(
    metadata.value.tanggalSelesai,
    7,
  );

  pesanRab.value = `Laporan Minggu Ke-${mingguSelesai} (${totalKumulatif.toFixed(2)}%) telah disubmit. Lembar baru Minggu Ke-${mingguBaru} otomatis dibuka dengan akumulasi volume sebelumnya pada kolom MINGGU LALU.`;
};

const bukaArsipMinggu = (arsip: RiwayatMingguSelesaiOultra29) => {
  metadata.value.mingguKe = arsip.mingguKe;
  metadata.value.bulanKe = arsip.bulanKe;
  metadata.value.tanggalMulai = arsip.tanggalMulai;
  metadata.value.tanggalSelesai = arsip.tanggalSelesai;
  items.value = arsip.snapshotItems.map((it) => ({ ...it }));
  pesanRab.value = `Menampilkan arsip Laporan Mingguan Ke-${arsip.mingguKe} (Progres kumulatif ${arsip.totalBobotKumulatif.toFixed(2)}%).`;
};

watch(
  [barisKalkulasi, metadata, totalNilaiKontrak],
  () => {
    emit(
      "update:progresKumulatif",
      bulatkan2DesimalOultra29(rekapTotal.value.totalBobot),
    );
    emit("update:barisCetak", barisKalkulasi.value);
    emit("update:metadataKontrak", {
      ...metadata.value,
      nilaiKontrakRab: totalNilaiKontrak.value,
    });
    emit(
      "update:detailRealisasi",
      barisKalkulasi.value.map((r) => ({
        itemRabId: r.id || `ITEM-RAB-${r.nomorUrut || "1"}`,
        volumePeriodeIni: r.volumeMingguIni,
        bobotPeriodeIniPersen: r.bobotMingguIniPersen,
        volumePeriodeLalu: r.volumeMingguLalu,
        bobotPeriodeLaluPersen: r.bobotMingguLaluPersen,
        kategoriDivisi: r.kategoriDivisi,
        nomorUrut: r.nomorUrut,
        uraianPekerjaan: r.uraianPekerjaan,
        satuan: r.satuan,
        volumeKontrak: r.volumeKontrak,
        hargaSatuanKontrak: r.hargaSatuanKontrak,
        jumlahHargaKontrak: r.jumlahHargaKontrak,
        bobotKontrakPersen: r.bobotKontrakPersen,
        volumeMingguIni: r.volumeMingguIni,
        rumusMingguIni: r.rumusMingguIni || "",
        volumeMingguLalu: r.volumeMingguLalu,
        rumusMingguLalu: r.rumusMingguLalu || "",
        bobotMingguIniPersen: r.bobotMingguIniPersen,
        bobotMingguLaluPersen: r.bobotMingguLaluPersen,
        totalVolumeKumulatif: r.totalVolumeKumulatif,
        totalBobotKumulatifPersen: r.totalBobotKumulatifPersen,
      })),
    );
  },
  { deep: true, immediate: true },
);

onMounted(() => void muatRabDariServer());

const tambahBaris = () => {
  items.value.push({
    nomorUrut: String(items.value.length + 1),
    kategoriDivisi: "II. PEKERJAAN TANAH & KONSTRUKSI",
    uraianPekerjaan: "",
    satuan: "M3",
    volumeKontrak: 1.0,
    hargaSatuanKontrak: 0,
    volumeMingguIni: 0,
    volumeMingguLalu: 0,
  });
};

const hapusBaris = (idx: number) => {
  if (items.value.length > 1) items.value.splice(idx, 1);
};
</script>

<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="border border-slate-300 rounded-[4px] bg-slate-50/70 p-4 space-y-4 text-xs"
  >
    <div
      class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5"
    >
      <div>
        <h3 class="text-sm font-extrabold text-slate-900">
          Input RAB Kontrak &amp; Realisasi Mingguan (Minggu Ke-{{
            metadata.mingguKe
          }})
        </h3>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span
          class="px-2.5 py-1 rounded-[4px] bg-slate-800 text-white font-bold"
        >
          Nilai Kontrak: Rp {{ formatRupiahOultra29(totalNilaiKontrak) }}
        </span>
        <span
          class="px-2.5 py-1 rounded-[4px] bg-emerald-800 text-white font-bold"
        >
          Progres Fisik: {{ rekapTotal.totalBobot.toFixed(2) }}%
        </span>
      </div>
    </div>

    <!-- Riwayat Laporan Mingguan yang Sudah Disubmit -->
    <div
      v-if="riwayatMingguan.length > 0"
      class="flex flex-wrap items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-[4px]"
    >
      <span class="font-bold text-slate-700">Riwayat Minggu Selesai:</span>
      <button
        v-for="rw in riwayatMingguan"
        :key="rw.mingguKe"
        type="button"
        @click="bukaArsipMinggu(rw)"
        :class="[
          'px-2.5 py-1 rounded-[3px] font-bold border cursor-pointer transition-colors',
          metadata.mingguKe === rw.mingguKe
            ? 'bg-blue-950 text-white border-blue-950'
            : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-blue-50',
        ]"
      >
        Minggu Ke-{{ rw.mingguKe }} ({{ rw.totalBobotKumulatif.toFixed(2) }}%)
      </button>
    </div>

    <div
      v-if="pesanRab"
      class="px-3 py-2 rounded-[4px] bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold"
    >
      {{ pesanRab }}
    </div>
    <div
      v-if="errorRab"
      class="px-3 py-2 rounded-[4px] bg-rose-50 border border-rose-200 text-rose-800 font-semibold"
    >
      {{ errorRab }}
    </div>

    <RabMetadataFormOultra29 :metadata="metadata" />
    <RabItemTableOultra29
      :items="items"
      :baris-kalkulasi="barisKalkulasi"
      :total-nilai-kontrak="totalNilaiKontrak"
      :total-bobot-kontrak="rekapTotal.bobotKontrak"
      :total-bobot-realisasi="rekapTotal.totalBobot"
      :minggu-ke-aktif="metadata.mingguKe"
      :is-saving-rab="isSavingRab"
      @tambah-baris="tambahBaris"
      @simpan-rab="simpanRabKontrakKeServer"
      @submit-lanjut-minggu="submitDanLanjutMingguBerikutnya"
      @hapus-baris="hapusBaris"
    />
  </div>
</template>
