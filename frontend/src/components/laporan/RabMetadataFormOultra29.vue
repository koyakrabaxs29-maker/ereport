<!-- File: frontend/src/components/laporan/RabMetadataFormOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29, type MetadataKontrakOultra29 } from "./laporanSharedOultra29";

defineProps<{
  metadata: MetadataKontrakOultra29;
}>();
</script>

<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-3 border border-slate-200 rounded-[4px]"
  >
    <div class="md:col-span-2">
      <label class="block font-bold text-slate-700 mb-1">MINGGU</label>
      <input
        v-model.number="metadata.mingguKe"
        type="number"
        min="1"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-2">
      <label class="block font-bold text-slate-700 mb-1">BULAN</label>
      <input
        v-model.number="metadata.bulanKe"
        type="number"
        min="1"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-4">
      <label class="block font-bold text-slate-700 mb-1">TANGGAL</label>
      <input
        v-model="metadata.tanggalMulai"
        type="date"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-4">
      <label class="block font-bold text-slate-700 mb-1">S.D. TANGGAL</label>
      <input
        v-model="metadata.tanggalSelesai"
        type="date"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
  </div>
</template>