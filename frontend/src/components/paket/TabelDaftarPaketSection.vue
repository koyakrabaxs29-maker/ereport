<!-- File: frontend/src/components/paket/TabelDaftarPaketSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from "../../composables/useInputPaketOultra29";

defineProps<{
  daftarPaket: any[];
}>();
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="overflow-x-auto border border-slate-200">
    <table class="w-full text-left text-xs border-collapse">
      <thead
        class="bg-slate-100 text-slate-800 uppercase font-bold border-b border-slate-200"
      >
        <tr>
          <th class="px-4 py-2.5">Kode</th>
          <th class="px-4 py-2.5">Judul Pekerjaan</th>
          <th class="px-4 py-2.5">PPK</th>
          <th class="px-4 py-2.5">PPTK</th>
          <th class="px-4 py-2.5">Pembantu PPTK / Pengawas</th>
          <th class="px-4 py-2.5">Status</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-200">
        <tr v-if="daftarPaket.length === 0">
          <td colspan="6" class="px-4 py-5 text-center text-slate-500">
            Belum ada judul pekerjaan pada ruang lingkup tanggung jawab Anda.
          </td>
        </tr>
        <tr
          v-for="pkt in daftarPaket"
          :key="pkt.id"
          class="hover:bg-slate-50"
        >
          <td class="px-4 py-2.5 font-mono font-bold text-slate-800">
            {{ pkt.kodePaket }}
          </td>
          <td class="px-4 py-2.5 font-semibold text-slate-900">
            {{ pkt.namaPaket }}
          </td>
          <td class="px-4 py-2.5 text-slate-700">
            {{ pkt.ppk?.namaLengkap || "-" }}
          </td>
          <td class="px-4 py-2.5 text-slate-700">
            {{ pkt.pptk?.namaLengkap || "-" }}
          </td>
          <td class="px-4 py-2.5">
            <span
              v-if="pkt.pengawas?.namaLengkap"
              class="font-bold text-emerald-800"
            >
              {{ pkt.pengawas.namaLengkap }}
            </span>
            <span v-else class="italic text-amber-700">
              Menunggu penetapan PPK / PPTK
            </span>
          </td>
          <td class="px-4 py-2.5">
            <span
              class="rounded-[4px] px-2 py-0.5 text-[11px] font-bold"
              :class="
                pkt.pengawas
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              "
            >
              {{ pkt.pengawas ? "AKTIF DILAPORKAN" : "BELUM ADA PENGAWAS" }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
