<script setup lang="ts">
// Developer ID: Oultra29 | Sub-komponen header aksi & pemilihan Bidang/Kategori FormLaporanDPUPR
defineProps<{
  infoTemplateAktif: Record<string, any>;
  isModeLaporanHarian: boolean;
  isModeTenagaKerja?: boolean;
  isSubmitting: boolean;
  isUploadingFoto: boolean;
  isLanjutHariBerikutnyaOultra29: boolean;
  statusPesan: string;
  errorPesan: string;
  form: Record<string, any>;
  lockBidang?: boolean;
  daftarBidangLaporan: Record<string, any>;
  daftarTemplateLaporan: Array<Record<string, any>>;
  kirimDanLanjutHariBerikutnyaOultra29: () => void;
  kirimLaporanKeServer: () => void;
}>();
</script>

<template>
  <div class="space-y-5">
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4"
      >
        <div>
          <span
            class="text-xs font-mono uppercase tracking-wider text-blue-900 font-bold"
          >
            e-Report &bull; {{ infoTemplateAktif.kodeDokumen }}
          </span>
          <h1 class="text-lg font-extrabold text-slate-900 mt-0.5">
            {{ infoTemplateAktif.judulResmi }}
          </h1>
        </div>
        <div class="flex items-center gap-2">
          <button
            v-if="isModeLaporanHarian"
            type="button"
            :disabled="isSubmitting || isUploadingFoto || isLanjutHariBerikutnyaOultra29"
            @click="kirimDanLanjutHariBerikutnyaOultra29"
            class="px-3.5 py-2 rounded-[4px] border border-emerald-500/40 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
          >
            {{ isLanjutHariBerikutnyaOultra29 ? "Memproses..." : "Kirim & Lanjut Hari Berikutnya" }}
          </button>
          <button
            type="button"
            :disabled="isSubmitting || isUploadingFoto || isLanjutHariBerikutnyaOultra29"
            @click="kirimLaporanKeServer"
            class="px-4 py-2 rounded-[4px] border border-blue-400/40 bg-blue-900/95 hover:bg-blue-800 backdrop-blur-md disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
          >
            {{ isSubmitting ? "Mengirim..." : "Kirim Laporan" }}
          </button>
        </div>
      </div>

      <div
        v-if="statusPesan"
        class="rounded-[4px] bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800"
      >
        {{ statusPesan }}
      </div>
      <div
        v-if="errorPesan"
        class="rounded-[4px] bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-800"
      >
        {{ errorPesan }}
      </div>

      <!-- 1. Pemilihan Bidang & Format Dokumen Resmi -->
      <div v-show="!isModeTenagaKerja" class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Bidang</label
          >
          <select
            v-model="form.kodeBidang"
            :disabled="lockBidang"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
          >
            <option
              v-for="(b, kode) in daftarBidangLaporan"
              :key="kode"
              :value="kode"
            >
              {{ kode }} - {{ b.nama }}
            </option>
          </select>
        </div>

        <div class="md:col-span-2">
          <label class="block font-bold text-slate-700 mb-1">
            Kategori
          </label>
          <select
            v-model="form.jenisTemplate"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900 font-semibold"
          >
            <option
              v-for="tpl in daftarTemplateLaporan"
              :key="tpl.kode"
              :value="tpl.kode"
            >
              {{ tpl.judulResmi }}
            </option>
          </select>
        </div>
      </div>
  </div>
</template>
