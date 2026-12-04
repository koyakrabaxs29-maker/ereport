<!-- File: frontend/src/components/laporan/PrintTandaTanganOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import { DEVELOPER_ID_OULTRA29, type MetadataKontrakOultra29 } from "./laporanSharedOultra29";

const props = defineProps<{
  metadataKontrak?: MetadataKontrakOultra29 | null;
  defaultNamaPptk: string;
  defaultNipPptk: string;
  modePejabat?: "kemajuan" | "tenaga-kerja";
  statusVerifikasi?: string;
}>();

const statusUpper = computed(() => String(props.statusVerifikasi || "").toUpperCase());

const badgePenyedia = computed(() => {
  if (["TERKIRIM", "DITINJAU_PPTK", "DISETUJUI_PPK"].includes(statusUpper.value)) {
    return "TTE Penyedia -> Konsultan Pengawas";
  }
  if (statusUpper.value === "PERLU_PERBAIKAN") {
    return "Perlu Revisi Penyedia Jasa";
  }
  return "Draft / Menunggu TTE Penyedia";
});

const badgeKonsultan = computed(() => {
  if (["DITINJAU_PPTK", "DISETUJUI_PPK"].includes(statusUpper.value)) {
    return "Diperiksa, Diverifikasi & TTE Konsultan";
  }
  if (statusUpper.value === "TERKIRIM") {
    return "Antrean Periksa, Verifikasi & TTE Konsultan";
  }
  return "Menunggu TTE Penyedia Jasa";
});

const badgePejabatTujuan = computed(() => {
  if (statusUpper.value === "DISETUJUI_PPK") {
    return "TTE & Pengesahan Selesai";
  }
  if (statusUpper.value === "DITINJAU_PPTK") {
    return "Diteruskan Setelah TTE Konsultan";
  }
  return "Menunggu Verifikasi & TTE Konsultan";
});
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="pt-6 space-y-6 text-[11px] text-center avoid-page-break">
    <div
      v-if="statusUpper"
      class="mx-auto flex flex-wrap items-center justify-center gap-2 rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-700 print:bg-white"
    >
      <span class="font-semibold">Status TTE:</span>
      <span class="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
        Penyedia: {{ badgePenyedia }}
      </span>
      <span class="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 font-medium text-sky-900">
        Konsultan: {{ badgeKonsultan }}
      </span>
      <span class="rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
        Pejabat Tujuan: {{ badgePejabatTujuan }}
      </span>
    </div>

    <template v-if="modePejabat === 'tenaga-kerja'">
      <div class="grid grid-cols-2 gap-8">
        <div class="space-y-14">
          <div>
            <p>Diperiksa Oleh,</p>
            <p class="font-bold uppercase">{{ metadataKontrak?.namaKonsultanPengawas || "CV/PT (Konsultan Pengawas)" }}</p>
          </div>
          <div>
            <p class="font-bold underline">{{ metadataKontrak?.namaSupervisiEngineering || "Nama Lengkap" }}</p>
            <p>Supervisi Engineering</p>
          </div>
        </div>

        <div class="space-y-14">
          <div>
            <p>Dibuat Oleh,</p>
            <p class="font-bold uppercase">{{ metadataKontrak?.namaPenyediaJasa || "CV/PT (Penyedia Jasa)" }}</p>
          </div>
          <div>
            <p class="font-bold underline">{{ metadataKontrak?.namaPelaksanaTeknis || "Nama Lengkap" }}</p>
            <p>Pelaksana Lapangan</p>
          </div>
        </div>
      </div>

      <div class="flex justify-center pt-2">
        <div class="space-y-14 w-72">
          <div>
            <p>Disetujui Oleh,</p>
            <p class="font-bold uppercase">Pembantu PPTK</p>
          </div>
          <div>
            <p class="font-bold underline">{{ metadataKontrak?.namaPembantuPptk || "Nama Lengkap" }}</p>
            <p>NIP. {{ metadataKontrak?.nipPembantuPptk || "-" }}</p>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="grid grid-cols-2 gap-8">
        <div class="space-y-14">
          <div>
            <p>Diperiksa Oleh,</p>
            <p class="font-bold uppercase">{{ metadataKontrak?.namaKonsultanPengawas || "CV/PT (Konsultan Pengawas)" }}</p>
          </div>
          <div>
            <p class="font-bold underline">{{ metadataKontrak?.namaSupervisiEngineering || "Nama Lengkap" }}</p>
            <p>Supervisi Engineering</p>
          </div>
        </div>

        <div class="space-y-14">
          <div>
            <p>Dibuat Oleh,</p>
            <p class="font-bold uppercase">{{ metadataKontrak?.namaPenyediaJasa || "CV/PT (Penyedia Jasa)" }}</p>
          </div>
          <div>
            <p class="font-bold underline">{{ metadataKontrak?.namaPelaksanaTeknis || "Nama Lengkap" }}</p>
            <p>Pelaksana Lapangan</p>
          </div>
        </div>
      </div>

      <div class="flex justify-center pt-2">
        <div class="space-y-14 w-80">
          <div>
            <p>Disetujui Oleh,</p>
            <p class="font-bold uppercase">PEJABAT PELAKSANA TEKNIS KEGIATAN</p>
          </div>
          <div>
            <p class="font-bold underline">{{ metadataKontrak?.namaPptk || defaultNamaPptk || "Nama Lengkap" }}</p>
            <p>NIP. {{ metadataKontrak?.nipPptk || defaultNipPptk || "-" }}</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>