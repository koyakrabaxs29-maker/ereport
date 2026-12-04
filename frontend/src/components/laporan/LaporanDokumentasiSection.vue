<!-- File: frontend/src/components/laporan/LaporanDokumentasiSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { ref } from "vue";
import type { ItemDokumentasiOultra29 } from "../../composables/useFormLaporanOultra29";

const DEVELOPER_ID_OULTRA29 = "Oultra29";

defineProps<{
  draftFoto: {
    judulFoto: string;
    tahapProgres: ItemDokumentasiOultra29["tahapProgres"];
    persentaseSaatFoto: number;
    lokasiDeskripsi: string;
    keteranganTeknis: string;
  };
  dokumentasiList: ItemDokumentasiOultra29[];
  isUploadingFoto: boolean;
  resolveUrlGambar: (urlFile: string) => string;
}>();

const emit = defineEmits<{
  (e: "pilih-file", file: File): void;
  (e: "hapus-foto", idLokal: string): void;
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  emit("pilih-file", file);
  if (fileInputRef.value) {
    fileInputRef.value.value = "";
  }
}
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="border-t border-slate-200 pt-4 space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="text-sm font-extrabold text-slate-900">
          Dokumentasi Lapangan
        </h2>
      </div>
    </div>

    <div
      class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-[4px] border border-slate-200"
    >
      <div class="md:col-span-2">
        <label class="block font-bold text-slate-700 mb-1"
          >Judul Dokumentasi Foto</label
        >
        <input
          v-model="draftFoto.judulFoto"
          type="text"
          class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
        />
      </div>
      <div>
        <label class="block font-bold text-slate-700 mb-1"
          >Tahap Progres</label
        >
        <select
          v-model="draftFoto.tahapProgres"
          class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
        >
          <option value="0%">0% (Awal)</option>
          <option value="25%">25%</option>
          <option value="50%">50%</option>
          <option value="75%">75%</option>
          <option value="100%">100% (Selesai)</option>
          <option value="PROGRES">PROGRES</option>
        </select>
      </div>
      <div>
        <label class="block font-bold text-slate-700 mb-1"
          >Persentase Saat ini (%)</label
        >
        <input
          v-model.number="draftFoto.persentaseSaatFoto"
          type="number"
          min="0"
          max="100"
          class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
        />
      </div>
      <div class="md:col-span-2">
        <label class="block font-bold text-slate-700 mb-1"
          >Keterangan Lokasi / STA</label
        >
        <input
          v-model="draftFoto.lokasiDeskripsi"
          type="text"
          class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
        />
      </div>
      <div class="md:col-span-2">
        <label class="block font-bold text-slate-700 mb-1">
          Pilih Berkas Foto (JPG, PNG, WEBP — Maks. 10 MB)
        </label>
        <input
          ref="fileInputRef"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          :disabled="isUploadingFoto"
          @change="handleFileChange"
          class="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-[4px] file:border-0 file:text-xs file:font-bold file:bg-blue-900 file:text-white hover:file:bg-blue-800 cursor-pointer"
        />
      </div>
    </div>

    <div v-if="isUploadingFoto" class="text-xs font-semibold text-blue-900">
      Mengunggah Foto...
    </div>

    <!-- Daftar Foto Terunggah -->
    <div
      v-if="dokumentasiList.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <div
        v-for="dok in dokumentasiList"
        :key="dok.idLokal"
        class="border border-slate-200 rounded-[4px] overflow-hidden bg-white shadow-sm flex flex-col justify-between"
      >
        <div>
          <img
            :src="resolveUrlGambar(dok.urlFile)"
            :alt="dok.judulFoto"
            class="w-full h-40 object-cover bg-slate-100 border-b border-slate-200"
          />
          <div class="p-3 space-y-1.5 text-xs">
            <div class="flex items-start justify-between gap-2">
              <span class="font-bold text-slate-900">{{
                dok.judulFoto
              }}</span>
              <span
                class="px-2 py-0.5 rounded-[4px] bg-emerald-50 text-emerald-700 font-bold text-[10px]"
              >
                {{ dok.tahapProgres }} ({{ dok.persentaseSaatFoto }}%)
              </span>
            </div>
            <p class="text-[11px] font-mono text-slate-600 break-all">
              URL: {{ dok.urlFile }}
            </p>
            <p class="text-[11px] font-mono text-slate-500 break-all">
              SHA-256: {{ dok.sha256 }}
            </p>
            <p class="text-[11px] font-mono text-blue-900 break-all">
              Chain ID: {{ dok.chainId }}
            </p>
          </div>
        </div>
        <div
          class="px-3 py-2 bg-slate-50 border-t border-slate-100 flex justify-end"
        >
          <button
            type="button"
            @click="emit('hapus-foto', dok.idLokal)"
            class="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
          >
            Hapus Foto
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
