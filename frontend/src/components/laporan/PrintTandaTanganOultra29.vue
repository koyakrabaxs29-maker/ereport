<!-- File: frontend/src/components/laporan/PrintTandaTanganOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29, type MetadataKontrakOultra29 } from "./laporanSharedOultra29";

defineProps<{
  metadataKontrak?: MetadataKontrakOultra29 | null;
  defaultNamaPptk: string;
  defaultNipPptk: string;
}>();
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="pt-6 text-[11px] text-center avoid-page-break">
    <div class="grid grid-cols-2 gap-8">
      <div class="space-y-14">
        <div>
          <p>TTE Penyedia Jasa,</p>
          <p class="font-bold uppercase">{{ metadataKontrak?.namaPenyediaJasa || "PT/CV (Penyedia Jasa)" }}</p>
        </div>
        <div>
          <p class="font-bold underline">{{ metadataKontrak?.namaPelaksanaTeknis || "Nama Lengkap" }}</p>
          <p>Pelaksana Lapangan</p>
        </div>
      </div>

      <div class="space-y-14">
        <div>
          <p>TTE Konsultan Pengawas,</p>
          <p class="font-bold uppercase">{{ metadataKontrak?.namaKonsultanPengawas || "KONSULTAN PENGAWAS (PT/CV)" }}</p>
        </div>
        <div>
          <p class="font-bold underline">{{ metadataKontrak?.namaSupervisiEngineering || "Nama Lengkap" }}</p>
          <p>Supervisi Engineering</p>
        </div>
      </div>
    </div>
  </div>
</template>