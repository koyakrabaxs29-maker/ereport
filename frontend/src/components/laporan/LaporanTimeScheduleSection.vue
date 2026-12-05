<!-- File: frontend/src/components/laporan/LaporanTimeScheduleSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import {
  DEVELOPER_ID_OULTRA29,
  formatAngkaOultra29,
} from "./laporanSharedOultra29";
import {
  mingguRomawi,
  romawiBulan,
  segmenSkalaKurvaOultra29,
  useLaporanTimeScheduleOultra29,
  type BarisTimeScheduleOultra29,
  type DataTimeScheduleOultra29,
} from "../../composables/useLaporanTimeScheduleOultra29";

export type { BarisTimeScheduleOultra29, DataTimeScheduleOultra29 };

const props = defineProps<{
  progresFisik: number;
  namaPaket: string;
  lokasiKegiatan: string;
  nomorLaporan: string;
  namaPelapor: string;
  nipPelapor: string;
  namaKepalaBidang: string;
  nipKepalaBidang: string;
  barisRabCetak?: any[];
  metadataKontrak?: Record<string, any> | null;
}>();

const emit = defineEmits<{
  (e: "update:progresFisik", val: number): void;
  (e: "update:dataTimeSchedule", payload: DataTimeScheduleOultra29): void;
}>();

const {
  kegiatan,
  pekerjaan,
  nomorSpk,
  masaPemeliharaanDefault,
  namaPpk,
  nipPpk,
  namaKonsultan,
  jabatanKonsultan,
  namaPenyedia,
  jabatanPenyedia,
  rows,
  slotAktif,
  totalBobot,
  adaRencanaMingguan,
  totalMingguDinamis,
  tambahMingguOultra29,
  bulanHeaderDinamis,
  pelaksanaanPerMinggu,
  kumulatifPerMinggu,
  rencanaPerMinggu,
  deviasiPerMinggu,
  rekapPelaksanaan,
  totalKumulatif,
  rekapRencana,
  selisihDeviasi,
  coordsRencana,
  coordsPelaksanaan,
  pointsRencanaStr,
  pointsPelaksanaanStr,
  tambahBaris,
  hapusBaris,
  draftRencanaSlotOultra29,
  parseAngkaInputOultra29,
  aturRencanaKumulatifSlotOultra29,
  tambahBulanKolomOultra29,
  hapusBulanKolomOultra29,
  tabelKurvaBoxRefOultra29,
  skalaKurvaTicksOultra29,
} = useLaporanTimeScheduleOultra29(props, emit);
</script>
<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="border-0 bg-white/95 p-2 text-xs text-slate-900 space-y-1"
  >
    <div
      class="flex items-center justify-end gap-3 text-[11px] font-medium text-slate-800"
    >
      <button
        type="button"
        @click="tambahBulanKolomOultra29(1)"
        class="hover:underline cursor-pointer bg-transparent border-0 p-0 text-slate-900"
      >
        + Kolom
      </button>
      <button
        type="button"
        @click="hapusBulanKolomOultra29(1)"
        class="hover:underline cursor-pointer bg-transparent border-0 p-0 text-slate-900"
      >
        Hapus
      </button>
    </div>

    <div
      :data-dev-id="DEVELOPER_ID_OULTRA29"
      class="overflow-x-auto rounded-xl bg-slate-50/70 border-y border-slate-200/80 px-3 py-2.5 text-[11px] tabular-nums"
    >
      <div class="flex items-stretch gap-3 min-w-max">
        <div
          class="flex items-center px-3 py-2 rounded-lg bg-white/90 border-b border-slate-200/80 shrink-0"
        >
          <span class="font-semibold tracking-wide text-slate-800 uppercase"
            >RENCANA</span
          >
        </div>

        <div class="flex items-stretch gap-2.5">
          <div
            v-for="(bln, bIdx) in bulanHeaderDinamis"
            :key="bln.key"
            class="flex flex-col rounded-lg bg-white/80 px-2.5 py-1.5 border-b border-slate-200/70"
          >
            <div
              class="text-[10px] font-semibold tracking-wider text-slate-500 uppercase pb-1 mb-1.5 border-b border-slate-200/80 text-center"
            >
              BULAN {{ romawiBulan[bIdx] || bIdx + 1 }}
            </div>

            <div class="flex items-center gap-1.5">
              <div
                v-for="mIdx in bln.colspan"
                :key="bln.key + '-w-' + mIdx"
                class="flex flex-col items-center gap-1 min-w-[68px]"
              >
                <span class="text-[10px] font-medium text-slate-500">
                  {{ mingguRomawi[mIdx - 1] }}
                </span>
                <input
                  :value="
                    draftRencanaSlotOultra29[bln.startIdx + mIdx - 1] !==
                    undefined
                      ? draftRencanaSlotOultra29[bln.startIdx + mIdx - 1]
                      : Number(
                          rencanaPerMinggu[bln.startIdx + mIdx - 1] || 0,
                        ).toFixed(2)
                  "
                  @input="
                    (e: Event) => {
                      draftRencanaSlotOultra29[bln.startIdx + mIdx - 1] = (
                        e.target as HTMLInputElement
                      ).value;
                    }
                  "
                  @change="
                    (e: Event) =>
                      aturRencanaKumulatifSlotOultra29(
                        bln.startIdx + mIdx - 1,
                        parseAngkaInputOultra29(
                          (e.target as HTMLInputElement).value,
                        ),
                      )
                  "
                  @blur="
                    (e: Event) =>
                      aturRencanaKumulatifSlotOultra29(
                        bln.startIdx + mIdx - 1,
                        parseAngkaInputOultra29(
                          (e.target as HTMLInputElement).value,
                        ),
                      )
                  "
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  :title="'Rencana minggu ke-' + (bln.startIdx + mIdx)"
                  class="w-full rounded-lg bg-white px-2 py-1 text-right text-[11px] font-medium text-slate-900 ring-1 ring-slate-200/90 transition hover:ring-slate-300 focus:bg-blue-50/40 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
