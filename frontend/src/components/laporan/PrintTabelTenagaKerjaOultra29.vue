<!-- File: frontend/src/components/laporan/PrintTabelTenagaKerjaOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from "./laporanSharedOultra29";

defineProps<{
  daftarTenaga: any[];
}>();
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="space-y-4 rounded-[4px] overflow-x-auto print:overflow-visible print:rounded-none">
    <table class="w-full text-[10px] border-collapse border-0 print:border print:border-slate-900">
      <thead class="font-bold text-center uppercase bg-slate-100/90 text-slate-700 print:bg-transparent print:text-slate-900">
        <tr>
          <th class="p-2 print:p-1.5 border-0 print:border print:border-slate-900 w-10">NO</th>
          <th class="p-2 print:p-1.5 border-0 print:border print:border-slate-900 text-left">KLASIFIKASI TENAGA KERJA</th>
          <th class="p-2 print:p-1.5 border-0 print:border print:border-slate-900 w-20">LAKI-LAKI</th>
          <th class="p-2 print:p-1.5 border-0 print:border print:border-slate-900 w-20">PEREMPUAN</th>
          <th class="p-2 print:p-1.5 border-0 print:border print:border-slate-900 w-20">TOTAL</th>
          <th class="p-2 print:p-1.5 border-0 print:border print:border-slate-900 text-left">KETERANGAN</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 print:divide-none">
        <tr
          v-for="(tk, i) in daftarTenaga"
          :key="i"
          class="odd:bg-white even:bg-slate-50/50 print:bg-transparent"
        >
          <td class="p-2 print:p-1 border-0 print:border print:border-slate-900 text-center">{{ i + 1 }}</td>
          <td class="p-2 print:p-1 border-0 print:border print:border-slate-900">{{ tk.jabatan }}</td>
          <td class="p-2 print:p-1 border-0 print:border print:border-slate-900 text-center">{{ tk.pria }}</td>
          <td class="p-2 print:p-1 border-0 print:border print:border-slate-900 text-center">{{ tk.wanita }}</td>
          <td class="p-2 print:p-1 border-0 print:border print:border-slate-900 text-center font-bold">{{ Number(tk.pria || 0) + Number(tk.wanita || 0) }}</td>
          <td class="p-2 print:p-1 border-0 print:border print:border-slate-900">{{ tk.keterangan }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
