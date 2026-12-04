<!-- File: frontend/src/components/laporan/PrintDokumentasiLampiranOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import type { ItemDokumentasiOultra29 } from "../../composables/useFormLaporanOultra29";

defineProps<{
  dokumentasiList: ItemDokumentasiOultra29[];
  resolveUrlGambar: (urlFile: string) => string;
}>();
</script>

<template>
  <div
    v-if="dokumentasiList.length > 0"
    :data-dev-id="'Oultra29'"
    class="print:hidden space-y-3 pt-6 border-t border-slate-200"
  >
    <h4 class="font-bold text-xs uppercase">
      Lampiran Dokumentasi Lapangan ({{ dokumentasiList.length }} Foto)
    </h4>
    <div class="grid grid-cols-2 gap-4">
      <div
        v-for="dok in dokumentasiList"
        :key="dok.idLokal"
        class="border border-slate-200 p-2 space-y-1.5 text-[11px] rounded-[4px]"
      >
        <img
          :src="resolveUrlGambar(dok.urlFile)"
          :alt="dok.judulFoto"
          class="w-full h-40 object-cover border border-slate-200"
        />
        <p class="font-bold">
          {{ dok.judulFoto }} ({{ dok.persentaseSaatFoto }}%)
        </p>
      </div>
    </div>
  </div>
</template>