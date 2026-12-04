<!-- File: frontend/src/components/paket/FormPenugasanPengawasSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from "../../composables/useInputPaketOultra29";

defineProps<{
  formPenugasanLapangan: {
    paketId: string;
    pengawasUserId: string;
  };
  peranAktif: string;
  daftarPaketTanggungJawab: any[];
  daftarPengawasBidang: any[];
  submitting: boolean;
}>();

const emit = defineEmits<{
  (e: "submit"): void;
}>();
</script>

<template>
  <form
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    @submit.prevent="emit('submit')"
    class="bg-amber-50/70 border border-amber-200 p-5 space-y-4 text-xs"
  >
    <div class="font-extrabold text-amber-950 uppercase tracking-wide">
      Penunjukan Pembantu PPTK / Pengawas Lapangan ({{ peranAktif }})
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
      <div>
        <label class="block font-bold text-slate-700 mb-1">
          Pilih Pekerjaan Tanggung Jawab Anda
        </label>
        <select
          v-model="formPenugasanLapangan.paketId"
          required
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        >
          <option value="" disabled>-- Pilih Judul Pekerjaan --</option>
          <option
            v-for="pkt in daftarPaketTanggungJawab"
            :key="pkt.id"
            :value="pkt.id"
          >
            [{{ pkt.kodePaket }}] {{ pkt.namaPaket }}
          </option>
        </select>
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1">
          Pilih Pembantu PPTK / Pengawas Lapangan
        </label>
        <select
          v-model="formPenugasanLapangan.pengawasUserId"
          required
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        >
          <option value="" disabled>
            -- Pilih Pembantu PPTK / Pengawas --
          </option>
          <option
            v-for="pgw in daftarPengawasBidang"
            :key="pgw.id"
            :value="pgw.id"
          >
            {{ pgw.namaLengkap }} (NIP. {{ pgw.nip }})
          </option>
        </select>
      </div>

      <div>
        <button
          type="submit"
          :disabled="submitting"
          class="w-full rounded-[4px] border border-emerald-400/50 bg-emerald-700/90 hover:bg-emerald-800 backdrop-blur-md text-white px-4 py-2 font-bold shadow-sm transition cursor-pointer"
        >
          {{ submitting ? "Menetapkan..." : "Tetapkan Pengawas Lapangan" }}
        </button>
      </div>
    </div>
  </form>
</template>
