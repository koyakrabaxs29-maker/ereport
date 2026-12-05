<!-- File: frontend/src/components/ppk/PpkFinalApprovalSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from "../../composables/useModulPpk";

const props = defineProps<{
  laporanMenungguApprovalPpk: any[];
  catatanPpkMap: Record<string, string>;
  verifyingId: string;
  cekPrasyaratPpk?: (lap: any) => { terpenuhi: boolean; pesan: string };
}>();

const emit = defineEmits<{
  (e: "update:catatan", laporanId: string, val: string): void;
  (e: "proses-approval", lap: any, status: "DISETUJUI" | "REVISI"): void;
}>();

function statusPrasyarat(lap: any): { terpenuhi: boolean; pesan: string } {
  if (!props.cekPrasyaratPpk) return { terpenuhi: true, pesan: "" };
  return props.cekPrasyaratPpk(lap);
}
</script>

<template>
  <div class="space-y-4">
    <div class="border-b border-slate-200 pb-2">
      <h3 class="text-sm font-extrabold uppercase tracking-wide text-slate-900">
        Antrean Pengesahan Akhir Laporan (Lolos Verifikasi PPTK)
      </h3>
      <p class="text-xs text-slate-500">
        Menampilkan laporan berstatus <strong>DITINJAU_PPTK</strong> yang siap di-TTE oleh PPK sebagai pihak <strong>Mengetahui</strong> (Laporan Bulanan &amp; Time Schedule mensyaratkan ACC PPTK pada Laporan Mingguan Kemajuan Pekerjaan).
      </p>
    </div>

    <div
      v-if="laporanMenungguApprovalPpk.length === 0"
      class="rounded-[4px] border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-600"
    >
      Tidak ada laporan yang menunggu pengesahan akhir PPK saat ini.
    </div>

    <div v-else class="space-y-4">
      <article
        v-for="lap in laporanMenungguApprovalPpk"
        :key="lap.id"
        class="rounded-[4px] border border-sky-200 bg-sky-50/30 p-4 space-y-3 text-xs"
      >
        <div class="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
          <div>
            <span class="rounded-[4px] bg-sky-900 px-2 py-0.5 text-[11px] font-bold text-white">
              {{ lap.jenisLaporan }}
            </span>
            <span class="ml-2 rounded-[4px] bg-sky-100 border border-sky-300 px-2 py-0.5 text-[11px] font-bold text-sky-900">
              Terverifikasi PPTK
            </span>
            <h4 class="mt-1.5 text-sm font-extrabold text-slate-900">
              {{ lap.paket?.namaPaket || `Paket ID: ${lap.paketId}` }}
            </h4>
          </div>

          <div class="text-right font-mono">
            <div class="text-xs font-extrabold text-sky-900">
              Fisik: {{ Number(lap.realisasiBobotPersen ?? 0).toFixed(2) }}%
            </div>
            <div class="text-[11px] text-slate-500">
              Deviasi: {{ Number(lap.deviasiBobotPersen ?? 0).toFixed(2) }}%
            </div>
          </div>
        </div>

        <p class="text-slate-700 whitespace-pre-line">
          {{ lap.uraianPekerjaan }}
        </p>

        <div
          v-if="!statusPrasyarat(lap).terpenuhi"
          class="rounded-[4px] border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900"
        >
          {{ statusPrasyarat(lap).pesan }}
        </div>

        <div class="flex flex-col md:flex-row gap-3 items-end pt-2 border-t border-slate-200">
          <div class="flex-1 w-full">
            <label class="block text-[11px] font-bold uppercase text-slate-700 mb-1">
              Catatan Pengesahan Akhir PPK
            </label>
            <input
              :value="catatanPpkMap[lap.id] || ''"
              type="text"
              placeholder="Catatan administrasi kontrak / persetujuan pembayaran termin..."
              class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              @input="emit('update:catatan', lap.id, ($event.target as HTMLInputElement).value)"
            />
          </div>

          <div class="flex gap-2">
            <button
              type="button"
              :disabled="verifyingId === lap.id"
              class="rounded-[4px] border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold px-3.5 py-2 transition cursor-pointer"
              @click="emit('proses-approval', lap, 'REVISI')"
            >
              Kembalikan Revisi
            </button>
            <button
              type="button"
              :disabled="verifyingId === lap.id || !statusPrasyarat(lap).terpenuhi"
              :title="!statusPrasyarat(lap).terpenuhi ? statusPrasyarat(lap).pesan : ''"
              class="rounded-[4px] border border-emerald-400/50 bg-emerald-700/90 hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed backdrop-blur-md text-white font-bold px-4 py-2 transition cursor-pointer"
              @click="emit('proses-approval', lap, 'DISETUJUI')"
            >
              {{ verifyingId === lap.id ? "Menandatangani (TTE)..." : "TTE Mengetahui (PPK)" }}
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>