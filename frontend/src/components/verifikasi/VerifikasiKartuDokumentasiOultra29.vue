<!-- File: frontend/src/components/verifikasi/VerifikasiKartuDokumentasiOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import {
  DEVELOPER_ID_OULTRA29,
  type ItemDokumentasiLaporan,
} from "../../composables/useVerifikasiPptkOultra29";

defineProps<{
  dokumentasi: ItemDokumentasiLaporan[];
  resolveUrlFoto: (dok: ItemDokumentasiLaporan) => string;
}>();

const emit = defineEmits<{
  (e: "buka-foto", dok: ItemDokumentasiLaporan): void;
}>();
</script>

<template>
  <div
    v-if="dokumentasi && dokumentasi.length > 0"
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="mt-3"
  >
    <p class="mb-2 text-xs font-semibold text-slate-800">
      Dokumentasi Lapangan Terlampir ({{ dokumentasi.length }} Berkas)
    </p>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="(dok, dIdx) in dokumentasi"
        :key="dok.id || dIdx"
        class="group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs"
      >
        <div
          class="relative h-32 w-full cursor-pointer overflow-hidden bg-slate-100"
          @click="emit('buka-foto', dok)"
        >
          <img
            v-if="resolveUrlFoto(dok)"
            :src="resolveUrlFoto(dok)"
            :alt="dok.judulDokumentasi || dok.judulFoto || 'Foto Progres'"
            class="h-full w-full object-cover transition duration-200 group-hover:scale-105"
          />
          <div
            v-else
            class="flex h-full items-center justify-center text-xs text-slate-400"
          >
            Pratinjau tidak tersedia
          </div>
          <span
            v-if="dok.publicChainId"
            class="absolute bottom-1.5 left-1.5 rounded bg-slate-900/85 px-1.5 py-0.5 font-mono text-[10px] text-amber-300"
          >
            {{ dok.publicChainId }}
          </span>
        </div>
        <div class="p-2.5 text-xs">
          <p class="font-semibold text-slate-900 line-clamp-1">
            {{
              dok.judulDokumentasi || dok.judulFoto || `Foto #${dIdx + 1}`
            }}
          </p>
          <p
            v-if="dok.keteranganFoto"
            class="mt-0.5 text-[11px] text-slate-600 line-clamp-2"
          >
            {{ dok.keteranganFoto }}
          </p>
          <p
            v-if="dok.koordinatLokasi"
            class="mt-1 font-mono text-[10px] text-slate-500"
          >
            GPS: {{ dok.koordinatLokasi }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>