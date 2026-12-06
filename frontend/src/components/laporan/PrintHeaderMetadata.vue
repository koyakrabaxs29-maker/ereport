<!-- File: frontend/src/components/laporan/PrintHeaderMetadata.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  formatTanggalIndoOultra29,
  type MetadataKontrakOultra29,
} from "./laporanShared";

const props = defineProps<{
  judulDokumen: string;
  namaPaketFallback: string;
  tanggalLaporanFallback: string;
  lokasiKegiatan?: string;
  latitude?: number | null;
  longitude?: number | null;
  metadataKontrak?: MetadataKontrakOultra29 | null;
}>();

const isFormatNakerStandar = computed(() =>
  String(props.judulDokumen || "").trim().toUpperCase().includes("TENAGA KERJA"),
);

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
  <div class="space-y-4" :data-dev="DEVELOPER_ID_OULTRA29">
    <!-- Format Header Khusus Laporan Mingguan Tenaga Kerja (Sesuai Beda.png) -->
    <div v-if="isFormatNakerStandar" class="border border-slate-900 bg-white text-[10.5px] text-slate-900">
      <div class="grid grid-cols-12 border-b border-slate-900">
        <div class="col-span-6 p-2 border-r border-slate-900 flex items-start">
          <span class="w-24 shrink-0 font-bold uppercase">KEGIATAN</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="font-semibold uppercase leading-snug">
            {{ metadataKontrak?.namaKegiatan || "PEMBANGUNAN DRAINASE KABUPATEN KARIMUN" }}
          </span>
        </div>
        <div class="col-span-6 p-2 flex flex-col items-center justify-center text-center font-extrabold uppercase tracking-wide leading-tight">
          <span>LAPORAN MINGGUAN</span>
          <span>TENAGA KERJA</span>
        </div>
      </div>

      <div class="grid grid-cols-12 border-b border-slate-900">
        <div class="col-span-6 p-2 border-r border-slate-900 flex items-start">
          <span class="w-24 shrink-0 font-bold uppercase">PEKERJAAN</span>
          <span class="mx-1.5 font-bold">:</span>
          <span class="font-semibold uppercase leading-snug">
            {{ metadataKontrak?.namaPekerjaan || namaPaketFallback }}
          </span>
        </div>
        <div class="col-span-6 p-2 space-y-0.5 text-[10px]">
          <div class="grid grid-cols-[110px_12px_1fr]">
            <span class="font-bold uppercase">MINGGU KE</span>
            <span class="font-bold">:</span>
            <span>{{ metadataKontrak?.mingguKe ?? 1 }}</span>
          </div>
          <div class="grid grid-cols-[110px_12px_1fr]">
            <span class="font-bold uppercase">BULAN KE</span>
            <span class="font-bold">:</span>
            <span>{{ metadataKontrak?.bulanKe ?? 1 }}</span>
          </div>
          <div class="grid grid-cols-[110px_12px_1fr]">
            <span class="font-bold uppercase">TANGGAL</span>
            <span class="font-bold">:</span>
            <span>{{ formatTanggalIndoOultra29(metadataKontrak?.tanggalMulai) }}</span>
          </div>
          <div class="grid grid-cols-[110px_12px_1fr]">
            <span class="font-bold uppercase">S/D TANGGAL</span>
            <span class="font-bold">:</span>
            <span>{{ formatTanggalIndoOultra29(metadataKontrak?.tanggalSelesai || tanggalLaporanFallback) }}</span>
          </div>
        </div>
      </div>

      <div class="p-2 space-y-0.5 text-[10px]">
        <div class="grid grid-cols-[185px_12px_1fr]">
          <span class="font-bold uppercase">DEPARTEMEN / INSTANSI</span>
          <span class="font-bold">:</span>
          <span class="uppercase">DINAS PEKERJAAN UMUM KAB. KARIMUN</span>
        </div>
        <div class="grid grid-cols-[185px_12px_1fr]">
          <span class="font-bold uppercase">PELAKSANA</span>
          <span class="font-bold">:</span>
          <span class="uppercase">{{ metadataKontrak?.namaPenyediaJasa || "-" }}</span>
        </div>
        <div class="grid grid-cols-[185px_12px_1fr_auto_1fr] items-center">
          <span class="font-bold uppercase">SURAT PERINTAH KERJA</span>
          <span class="font-bold">:</span>
          <span class="uppercase">{{ metadataKontrak?.nomorSpkKontrak || "-" }}</span>
          <span class="font-bold px-3">Tgl.</span>
          <span class="uppercase">{{ metadataKontrak?.tanggalSpkKontrak || "-" }}</span>
        </div>
        <div class="grid grid-cols-[185px_12px_1fr]">
          <span class="font-bold uppercase">WAKTU PELAKSANAAN</span>
          <span class="font-bold">:</span>
          <span class="uppercase">{{ (metadataKontrak as any)?.waktuPelaksanaan || "-" }}</span>
        </div>
        <div class="grid grid-cols-[185px_12px_1fr]">
          <span class="font-bold uppercase">PEKERJAAN DIMULAI TGL</span>
          <span class="font-bold">:</span>
          <span class="uppercase">{{ metadataKontrak?.tanggalMulai || "-" }}</span>
        </div>
        <div class="grid grid-cols-[185px_12px_1fr]">
          <span class="font-bold uppercase">PEKERJAAN SELESAI TGL</span>
          <span class="font-bold">:</span>
          <span class="uppercase">{{ metadataKontrak?.tanggalSelesai || "-" }}</span>
        </div>
      </div>
    </div>

    <!-- Header Standar Dokumen Lainnya -->
    <template v-else>
      <div class="text-center pb-1">
        <h2 class="text-[14pt] font-extrabold uppercase tracking-wide leading-tight text-blue-950 print:text-slate-900">
          <span class="block">{{ barisJudul.baris1 }}</span>
          <span v-if="barisJudul.baris2" class="block">{{ barisJudul.baris2 }}</span>
        </h2>
      </div>

      <div class="grid grid-cols-12 gap-4 items-start text-[11px]">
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
    </template>
  </div>
</template>