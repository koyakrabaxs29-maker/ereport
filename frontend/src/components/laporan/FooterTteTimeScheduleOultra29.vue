<!--
  File: frontend/src/components/laporan/FooterTteTimeScheduleOultra29.vue
  Developer ID: Oultra29 | Blok status TTE & tanda tangan cetak Time Schedule
-->
<script setup lang="ts">
defineProps<{
  statusVerifikasi?: string | null;
  metadataKontrak?: any;
  dataTimeSchedule?: any;
  infoBidangAktif: any;
  namaPelapor?: string;
}>();
</script>

<template>
  <div class="pt-6 space-y-4 avoid-page-break">
    <div
      v-if="statusVerifikasi"
      class="mx-auto flex flex-wrap items-center justify-center gap-2 rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-700 print:bg-white"
    >
      <span class="font-semibold">Status TTE:</span>
      <span class="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
        Penyedia: {{ ["TERKIRIM", "DITINJAU_PPTK", "DISETUJUI_PPK"].includes(String(statusVerifikasi).toUpperCase()) ? "TTE Penyedia -> Konsultan Pengawas" : String(statusVerifikasi).toUpperCase() === "PERLU_PERBAIKAN" ? "Perlu Revisi Penyedia Jasa" : "Draft / Menunggu TTE Penyedia" }}
      </span>
      <span class="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 font-medium text-sky-900">
        Konsultan: {{ ["DITINJAU_PPTK", "DISETUJUI_PPK"].includes(String(statusVerifikasi).toUpperCase()) ? "Diperiksa, Diverifikasi & TTE Konsultan" : String(statusVerifikasi).toUpperCase() === "TERKIRIM" ? "Antrean Periksa, Verifikasi & TTE Konsultan" : "Menunggu TTE Penyedia Jasa" }}
      </span>
      <span class="rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
        Pejabat Tujuan (PPK): {{ String(statusVerifikasi).toUpperCase() === "DISETUJUI_PPK" ? "TTE & Pengesahan Selesai" : ["DITINJAU_PPTK"].includes(String(statusVerifikasi).toUpperCase()) ? "Diteruskan Setelah TTE Konsultan" : "Menunggu Verifikasi & TTE Konsultan" }}
      </span>
    </div>
    <div class="grid grid-cols-3 gap-6 text-center text-[10px] avoid-page-break">
      <div class="space-y-12">
        <div>
          <p>Diketahui Oleh,</p>
          <p class="font-bold uppercase">PEJABAT PEMBUAT KOMITMEN</p>
        </div>
        <div>
          <p class="font-bold underline">
            {{ metadataKontrak?.namaPpk || dataTimeSchedule?.namaPpk || infoBidangAktif.kepalaBidang || "Nama Lengkap" }}
          </p>
          <p>NIP. {{ metadataKontrak?.nipPpk || dataTimeSchedule?.nipPpk || infoBidangAktif.nipKabid || "-" }}</p>
        </div>
      </div>

      <div class="space-y-12">
        <div>
          <p>Disetujui Oleh,</p>
          <p class="font-bold uppercase">CV/PT (KONSULTAN PENGAWAS)</p>
        </div>
        <div>
          <p class="font-bold underline">
            {{ metadataKontrak?.namaDirekturKonsultan || dataTimeSchedule?.namaKonsultan || "Nama Lengkap" }}
          </p>
          <p>Direktur</p>
        </div>
      </div>

      <div class="space-y-12">
        <div>
          <p>Dibuat Oleh,</p>
          <p class="font-bold uppercase">CV/PT (PENYEDIA JASA)</p>
        </div>
        <div>
          <p class="font-bold underline">
            {{ metadataKontrak?.namaDirekturPenyedia || dataTimeSchedule?.namaPenyedia || namaPelapor || "Nama Lengkap" }}
          </p>
          <p>Direktur</p>
        </div>
      </div>
    </div>
  </div>
</template>
