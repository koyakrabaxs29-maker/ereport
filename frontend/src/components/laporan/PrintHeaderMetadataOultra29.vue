<!-- File: frontend/src/components/laporan/PrintHeaderMetadataOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  formatTanggalIndoOultra29,
  type MetadataKontrakOultra29,
} from "./laporanSharedOultra29";

const props = defineProps<{
  judulDokumen: string;
  namaPaketFallback: string;
  tanggalLaporanFallback: string;
  lokasiKegiatan?: string;
  latitude?: number | null;
  longitude?: number | null;
  metadataKontrak?: MetadataKontrakOultra29 | null;
}>();

const barisJudul = computed(() => {
  const teks = (props.judulDokumen || "LAPORAN MINGGUAN KEMAJUAN PEKERJAAN").trim().toUpperCase();
  if (teks.startsWith("LAPORAN MINGGUAN ")) {
    return {
      baris1: "LAPORAN MINGGUAN",
      baris2: teks.replace(/^LAPORAN MINGGUAN\s+/, ""),
    };
  }
  if (teks.startsWith("LAPORAN BULANAN ")) {
    return {
      baris1: "LAPORAN BULANAN",
      baris2: teks.replace(/^LAPORAN BULANAN\s+/, ""),
    };
  }
  return {
    baris1: teks,
    baris2: "",
  };
});
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="space-y-4">
    <!-- Judul Utama 14pt Menjadi 2 Baris di Tengah Atas Halaman -->
    <div class="text-center pb-1">
      <h2 class="text-[14pt] font-extrabold uppercase tracking-wide leading-tight text-blue-950 print:text-slate-900">
        <span class="block">{{ barisJudul.baris1 }}</span>
        <span v-if="barisJudul.baris2" class="block">{{ barisJudul.baris2 }}</span>
      </h2>
    </div>

    <!-- Metadata Kiri & Kanan dengan Jarak Titik Dua Rapat (1-2 Spasi) -->
    <div class="grid grid-cols-12 gap-4 items-start text-[11px]">
      <!-- Sisi Kiri: Kegiatan & Pekerjaan -->
      <div class="col-span-7 space-y-1.5 bg-transparent">
        <div class="flex items-start">
          <span class="w-20 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">KEGIATAN</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="flex-1 font-medium leading-snug">{{ metadataKontrak?.namaKegiatan || "-" }}</span>
        </div>
        <div class="flex items-start">
          <span class="w-20 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">PEKERJAAN</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="flex-1 font-medium leading-snug">{{ metadataKontrak?.namaPekerjaan || namaPaketFallback }}</span>
        </div>
        <div v-if="lokasiKegiatan" class="flex items-start">
          <span class="w-20 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">LOKASI</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="flex-1 font-medium leading-snug">{{ lokasiKegiatan }}</span>
        </div>
        <div v-if="latitude !== null && latitude !== undefined && longitude !== null && longitude !== undefined" class="flex items-start">
          <span class="w-20 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">KOORDINAT</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="flex-1 font-mono text-[10px]">{{ latitude }}, {{ longitude }}</span>
        </div>
      </div>

      <!-- Sisi Kanan: Periode Minggu/Bulan/Tanggal -->
      <div class="col-span-5 bg-transparent space-y-1 text-[11px] pl-4">
        <div class="flex items-baseline">
          <span class="w-24 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">MINGGU KE</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="font-semibold print:font-normal">{{ metadataKontrak?.mingguKe ?? 1 }}</span>
        </div>
        <div class="flex items-baseline">
          <span class="w-24 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">BULAN KE</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="font-semibold print:font-normal">{{ metadataKontrak?.bulanKe ?? 1 }}</span>
        </div>
        <div class="flex items-baseline">
          <span class="w-24 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">TANGGAL</span>
          <span class="mx-1.5 font-bold">:</span>
          <span>{{ formatTanggalIndoOultra29(metadataKontrak?.tanggalMulai) }}</span>
        </div>
        <div class="flex items-baseline">
          <span class="w-24 shrink-0 font-bold uppercase text-slate-700 print:text-slate-900">S.D. TANGGAL</span>
          <span class="mx-1.5 font-bold">:</span>
          <span>{{ formatTanggalIndoOultra29(metadataKontrak?.tanggalSelesai || tanggalLaporanFallback) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
