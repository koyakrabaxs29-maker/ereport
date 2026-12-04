<!-- File: frontend/src/components/laporan/RabMetadataFormOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29, type MetadataKontrakOultra29 } from "./laporanSharedOultra29";

defineProps<{
  metadata: MetadataKontrakOultra29;
}>();
</script>

<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-3 border border-slate-200 rounded-[4px]"
  >
    <div class="md:col-span-4">
      <label class="block font-bold text-slate-700 mb-1">Nomor Kontrak / SPK</label>
      <input
        v-model="metadata.nomorSpkKontrak"
        type="text"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px] font-mono"
      />
    </div>
    <div class="md:col-span-2">
      <label class="block font-bold text-slate-700 mb-1">Tanggal Kontrak / SPK</label>
      <input
        v-model="metadata.tanggalSpkKontrak"
        type="date"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-6">
      <label class="block font-bold text-slate-700 mb-1">KEGIATAN (Sesuai Kop Dokumen)</label>
      <input
        v-model="metadata.namaKegiatan"
        type="text"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>

    <div class="md:col-span-6">
      <label class="block font-bold text-slate-700 mb-1">PEKERJAAN (Sesuai Kop Dokumen)</label>
      <input
        v-model="metadata.namaPekerjaan"
        type="text"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-1">
      <label class="block font-bold text-slate-700 mb-1">MINGGU</label>
      <input
        v-model.number="metadata.mingguKe"
        type="number"
        min="1"
        class="w-full px-2 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-1">
      <label class="block font-bold text-slate-700 mb-1">BULAN</label>
      <input
        v-model.number="metadata.bulanKe"
        type="number"
        min="1"
        class="w-full px-2 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-2">
      <label class="block font-bold text-slate-700 mb-1">TANGGAL</label>
      <input
        v-model="metadata.tanggalMulai"
        type="date"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-2">
      <label class="block font-bold text-slate-700 mb-1">S.D. TANGGAL</label>
      <input
        v-model="metadata.tanggalSelesai"
        type="date"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>

    <!-- Identitas Penandatangan Dokumen -->
    <div class="md:col-span-3">
      <label class="block font-bold text-slate-700 mb-1">Konsultan Pengawas (PT/CV)</label>
      <input
        v-model="metadata.namaKonsultanPengawas"
        type="text"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-3">
      <label class="block font-bold text-slate-700 mb-1">Supervisi Engineering</label>
      <input
        v-model="metadata.namaSupervisiEngineering"
        type="text"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-3">
      <label class="block font-bold text-slate-700 mb-1">Penyedia Jasa (PT/CV)</label>
      <input
        v-model="metadata.namaPenyediaJasa"
        type="text"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
    <div class="md:col-span-3">
      <label class="block font-bold text-slate-700 mb-1">Pelaksana Teknis</label>
      <input
        v-model="metadata.namaPelaksanaTeknis"
        type="text"
        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-[3px]"
      />
    </div>
  </div>
</template>
