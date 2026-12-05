<!-- File: frontend/src/components/PembantuPptkAssignmentBar.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";

const DEVELOPER_ID_OULTRA29 = "Oultra29";

const props = defineProps<{
  namaPengguna: string;
  nipPengguna: string;
  bidangKode: string;
  peranKode?: string;
  daftarPaket: any[];
  paketTerpilihId: string;
  paketAktif: any;
  jumlahLaporan: number;
  jumlahMenunggu: number;
  jumlahDisetujui: number;
}>();

const emit = defineEmits<{
  (e: "pilih-paket", id: string): void;
  (e: "buka-verifikasi"): void;
}>();

const labelPeranTampil = computed(() => {
  const kode = String(props.peranKode || "").toUpperCase();
  if (!kode || kode === "PENYEDIA_JASA" || kode === "PENYEDIA" || kode.includes("PENYEDIA")) {
    return "Penyedia Jasa";
  }
  if (kode === "KONSULTAN_PENGAWAS" || kode === "KONSULTAN" || kode.includes("KONSULTAN")) {
    return "Konsultan Pengawas";
  }
  if (kode === "PENGAWAS_LAPANGAN" || kode === "PENGAWAS" || kode.includes("PEMBANTU_PPTK")) {
    return "Pembantu PPTK";
  }
  if (kode === "PPTK") return "PPTK";
  if (kode === "PPK") return "PPK";
  if (kode === "KPA") return "KPA";
  if (kode === "PA") return "PA";
  return kode;
});
</script>

<template>
  <section
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="print:hidden w-full border-y border-sky-200 bg-gradient-to-r from-sky-50/90 via-white to-blue-50/70 px-5 py-4 sm:px-8 space-y-3"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="rounded-[4px] bg-blue-900 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white"
          >
            {{ labelPeranTampil }} &bull; {{ bidangKode }}
          </span>
          <span class="text-xs font-bold text-slate-700">
            {{ namaPengguna }}
            <span v-if="nipPengguna" class="font-mono text-slate-500">({{ nipPengguna }})</span>
          </span>
        </div>
        <p class="mt-1 text-xs text-slate-600">
          Paket Aktif:
          <strong class="text-slate-900">
            {{ paketAktif ? `${paketAktif.kodePaket} — ${paketAktif.namaPaket}` : "Belum ada paket penugasan aktif" }}
          </strong>
          <span v-if="paketAktif?.lokasiPekerjaan" class="text-slate-500">
            &bull; {{ paketAktif.lokasiPekerjaan }}
          </span>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="rounded-[4px] border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700">
          Laporan Tercatat: <strong>{{ jumlahLaporan }}</strong>
        </span>
        <span class="rounded-[4px] border border-amber-200 bg-amber-50 px-2.5 py-1 font-bold text-amber-900">
          Menunggu Tinju: <strong>{{ jumlahMenunggu }}</strong>
        </span>
        <span class="rounded-[4px] border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-900">
          Disetujui: <strong>{{ jumlahDisetujui }}</strong>
        </span>
        <button
          type="button"
          class="rounded-[4px] border border-emerald-600 bg-emerald-600 px-3 py-1 font-extrabold text-white hover:bg-emerald-700 transition cursor-pointer"
          @click="emit('buka-verifikasi')"
        >
          Pantau Status Verifikasi
        </button>
      </div>
    </div>

    <div v-if="daftarPaket.length > 0" class="flex flex-wrap items-center gap-2 pt-1">
      <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
        Paket Penugasan ({{ daftarPaket.length }}):
      </span>
      <button
        v-for="pkt in daftarPaket"
        :key="pkt.id"
        type="button"
        class="rounded-[4px] border px-3 py-1.5 text-left text-xs transition cursor-pointer"
        :class="
          pkt.id === paketTerpilihId
            ? 'border-blue-700 bg-blue-700 font-extrabold text-white shadow-xs'
            : 'border-slate-200 bg-white font-semibold text-slate-700 hover:border-sky-300 hover:bg-sky-50'
        "
        @click="emit('pilih-paket', pkt.id)"
      >
        <span>{{ pkt.kodePaket }}</span>
        <span class="opacity-80"> &mdash; {{ pkt.namaPaket }}</span>
      </button>
    </div>
  </section>
</template>