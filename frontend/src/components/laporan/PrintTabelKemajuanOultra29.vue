<!-- File: frontend/src/components/laporan/PrintTabelKemajuanOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  formatAngkaOultra29,
  hitungRekapBobotOultra29,
  kelompokkanDivisiOultra29,
  type BarisKalkulasiRabOultra29,
} from "./laporanSharedOultra29";

const props = defineProps<{
  barisRabCetak?: BarisKalkulasiRabOultra29[];
}>();

const grupDivisiCetak = computed(() =>
  kelompokkanDivisiOultra29(props.barisRabCetak ?? []),
);
const rekapCetak = computed(() =>
  hitungRekapBobotOultra29(props.barisRabCetak ?? []),
);
const jumlahBarisItem = computed(() => (props.barisRabCetak ?? []).length);
</script>

<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="rounded-[4px] overflow-x-auto print:overflow-visible print:rounded-none"
  >
    <table
      class="w-full text-[10px] border-collapse border-0 print:border print:border-slate-900"
    >
      <thead
        class="text-center font-bold uppercase bg-slate-100/90 text-slate-700 print:bg-transparent print:text-slate-900"
      >
        <tr>
          <th
            rowspan="2"
            class="px-1.5 py-2 print:p-1 border-0 print:border print:border-slate-900 w-8"
          >
            NO
          </th>
          <th
            rowspan="2"
            class="px-1.5 py-2 print:p-1 border-0 print:border print:border-slate-900"
          >
            URAIAN PEKERJAAN
          </th>
          <th
            rowspan="2"
            class="px-1.5 py-2 print:p-1 border-0 print:border print:border-slate-900 w-20"
          >
            VOLUME
          </th>
          <th
            rowspan="2"
            class="px-1.5 py-2 print:p-1 border-0 print:border print:border-slate-900 w-14"
          >
            BOBOT<br />%
          </th>
          <th
            colspan="2"
            class="px-1 py-1.5 print:p-1 border-b border-slate-200/70 print:border print:border-slate-900"
          >
            VOLUME
          </th>
          <th
            colspan="2"
            class="px-1 py-1.5 print:p-1 border-b border-slate-200/70 print:border print:border-slate-900"
          >
            BOBOT (%)
          </th>
          <th
            rowspan="2"
            class="px-1.5 py-2 print:p-1 border-0 print:border print:border-slate-900 w-16"
          >
            TOTAL<br />VOLUME
          </th>
          <th
            rowspan="2"
            class="px-1.5 py-2 print:p-1 border-0 print:border print:border-slate-900 w-16"
          >
            TOTAL<br />BOBOT<br />%
          </th>
        </tr>
        <tr class="bg-slate-100/60 print:bg-transparent">
          <th
            class="px-1 py-1.5 print:p-1 border-0 print:border print:border-slate-900 w-16"
          >
            MINGGU<br />INI
          </th>
          <th
            class="px-1 py-1.5 print:p-1 border-0 print:border print:border-slate-900 w-16"
          >
            MINGGU<br />LALU
          </th>
          <th
            class="px-1 py-1.5 print:p-1 border-0 print:border print:border-slate-900 w-14"
          >
            MINGGU<br />INI
          </th>
          <th
            class="px-1 py-1.5 print:p-1 border-0 print:border print:border-slate-900 w-14"
          >
            MINGGU<br />LALU
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 print:divide-none">
        <template v-for="(grup, gIdx) in grupDivisiCetak" :key="gIdx">
          <!-- Baris Judul Divisi: 1 Baris Penuh di Layar, Garis Kolom Tetap Utuh saat Print -->
          <tr class="font-bold bg-slate-50/90 print:bg-transparent">
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-1 border-0 print:border-x print:border-slate-900 text-center text-blue-950 print:text-slate-900"
            >
              {{ grup.divisi.split(".")[0] }}
            </td>
            <td
              colspan="9"
              class="px-1.5 py-1.5 print:hidden uppercase whitespace-nowrap text-blue-950"
            >
              {{
                grup.divisi.includes(".")
                  ? grup.divisi.split(".").slice(1).join(".").trim()
                  : grup.divisi
              }}
            </td>
            <td
              class="hidden print:table-cell print:px-1 print:py-1 print:border-x print:border-slate-900 uppercase whitespace-nowrap text-slate-900"
            >
              {{
                grup.divisi.includes(".")
                  ? grup.divisi.split(".").slice(1).join(".").trim()
                  : grup.divisi
              }}
            </td>
            <td
              v-for="n in 8"
              :key="n"
              class="hidden print:table-cell print:border-x print:border-slate-900"
            ></td>
          </tr>

          <!-- Baris Item Pekerjaan -->
          <tr
            v-for="(row, idx) in grup.items"
            :key="idx"
            class="odd:bg-white even:bg-slate-50/50 hover:bg-blue-50/30 print:bg-transparent transition-colors"
          >
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-center text-slate-500 print:text-slate-900"
            >
              {{ row.nomorUrut || idx + 1 }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900"
            >
              {{ row.uraianPekerjaan }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums whitespace-nowrap"
            >
              {{ formatAngkaOultra29(row.volumeKontrak, 2) }} {{ row.satuan }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums"
            >
              {{ formatAngkaOultra29(row.bobotKontrakPersen, 2) }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums"
            >
              {{
                row.volumeMingguIni > 0
                  ? formatAngkaOultra29(row.volumeMingguIni, 2)
                  : "-"
              }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums"
            >
              {{
                row.volumeMingguLalu > 0
                  ? formatAngkaOultra29(row.volumeMingguLalu, 2)
                  : "-"
              }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums"
            >
              {{
                row.bobotMingguIniPersen > 0
                  ? formatAngkaOultra29(row.bobotMingguIniPersen, 2)
                  : "-"
              }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums"
            >
              {{
                row.bobotMingguLaluPersen > 0
                  ? formatAngkaOultra29(row.bobotMingguLaluPersen, 2)
                  : "-"
              }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums"
            >
              {{ formatAngkaOultra29(row.totalVolumeKumulatif, 2) }}
            </td>
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right font-semibold tabular-nums"
            >
              {{ formatAngkaOultra29(row.totalBobotKumulatifPersen, 2) }}
            </td>
          </tr>
        </template>

        <tr v-if="jumlahBarisItem <= 12" class="hidden print:table-row h-28">
          <td v-for="n in 10" :key="n" class="border-x border-slate-900"></td>
        </tr>
      </tbody>
      <tfoot class="bg-slate-100/90 print:bg-transparent">
        <tr>
          <td
            class="p-1.5 print:p-1 border-0 print:border print:border-slate-900"
          ></td>
          <td
            class="p-1.5 print:p-1 border-0 print:border print:border-slate-900"
          ></td>
          <td
            class="p-1.5 print:p-1 border-0 print:border print:border-slate-900"
          ></td>
          <td
            class="p-1.5 print:p-1 border-0 print:border print:border-slate-900 text-right font-bold tabular-nums"
          >
            {{ formatAngkaOultra29(rekapCetak.bobotKontrak, 2) }}
          </td>
          <td
            colspan="5"
            class="p-1.5 print:p-1 border-0 print:border print:border-slate-900 text-right text-[9px] font-semibold text-slate-600 print:text-slate-900"
          ></td>
          <td
            class="p-1.5 print:p-1 border-0 print:border print:border-slate-900 text-right font-bold text-blue-950 print:text-slate-900 tabular-nums"
          >
            {{ formatAngkaOultra29(rekapCetak.totalBobot, 2) }}
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
</template>
