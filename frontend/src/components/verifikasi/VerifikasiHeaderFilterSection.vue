<!-- File: frontend/src/components/verifikasi/VerifikasiHeaderFilterSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import {
  DEVELOPER_ID_OULTRA29,
  type ItemLaporanVerifikasi,
} from "../../composables/useVerifikasiPptkOultra29";

type FilterTabType = "SEMUA" | "MENUNGGU" | "DISETUJUI" | "REVISI";

defineProps<{
  kodeBidangAktif: string;
  namaVerifikator: string;
  peranVerifikator: string;
  loading: boolean;
  daftarLaporan: ItemLaporanVerifikasi[];
  filterStatus: FilterTabType;
}>();

const emit = defineEmits<{
  (e: "refresh"): void;
  (e: "ubah-filter", status: FilterTabType): void;
}>();
</script>

<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 px-6 py-5 text-white"
  >
    <div
      class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
    >
      <div>
        <h2 class="mt-1 text-lg font-bold tracking-tight">
          Verifikasi Laporan Progres Pekerjaan — Bidang {{ kodeBidangAktif }}
        </h2>
        <p class="mt-0.5 text-xs text-slate-300">
          Verifikator Aktif:
          <strong class="text-white">{{ namaVerifikator }}</strong> ({{
            peranVerifikator
          }})
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-sky-400/40 bg-sky-900/60 px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-sky-800 transition cursor-pointer"
          :disabled="loading"
          @click="emit('refresh')"
        >
          {{ loading ? "Memuat Data..." : "Muat Ulang Laporan" }}
        </button>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap gap-2 border-t border-slate-700/70 pt-3">
      <button
        v-for="tab in [
          { id: 'SEMUA', label: `Semua (${daftarLaporan.length})` },
          {
            id: 'MENUNGGU',
            label: `Menunggu (${daftarLaporan.filter((l) => l.statusVerifikasi === 'TERKIRIM').length})`,
          },
          {
            id: 'DISETUJUI',
            label: `Disetujui (${daftarLaporan.filter((l) => ['DITINJAU_PPTK', 'DISETUJUI_PPK'].includes(l.statusVerifikasi)).length})`,
          },
          {
            id: 'REVISI',
            label: `Revisi (${daftarLaporan.filter((l) => l.statusVerifikasi === 'PERLU_PERBAIKAN').length})`,
          },
        ]"
        :key="tab.id"
        type="button"
        class="rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer"
        :class="
          filterStatus === tab.id
            ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
            : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700'
        "
        @click="emit('ubah-filter', tab.id as FilterTabType)"
      >
        {{ tab.label }}
      </button>
    </div>
  </div>
</template>
