<!-- File: frontend/src/components/laporan/LaporanRabProgressSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import RabItemTableOultra29 from "./RabItemTableOultra29.vue";
import RabMetadataFormOultra29 from "./RabMetadataFormOultra29.vue";
import {
  bulatkan2DesimalOultra29,
  DEVELOPER_ID_OULTRA29,
  formatRupiahOultra29,
  type BarisKalkulasiRabOultra29,
  type ItemRabInputOultra29,
  type MetadataKontrakOultra29,
} from "./laporanSharedOultra29";
import {
  useLaporanRabProgressOultra29,
  type RiwayatMingguSelesaiOultra29,
} from "../../composables/useLaporanRabProgressOultra29";

export type {
  BarisKalkulasiRabOultra29,
  ItemRabInputOultra29,
  MetadataKontrakOultra29,
};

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

const {
  isSavingRab,
  pesanRab,
  errorRab,
  riwayatMingguan,
  metadata,
  items,
  totalNilaiKontrak,
  barisKalkulasi,
  rekapTotal,
  muatRabDariServer,
  simpanRabKontrakKeServer,
  submitDanLanjutMingguBerikutnya,
  bukaArsipMinggu,
  tambahBaris,
  hapusBaris,
} = useLaporanRabProgressOultra29(computed(() => props));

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
