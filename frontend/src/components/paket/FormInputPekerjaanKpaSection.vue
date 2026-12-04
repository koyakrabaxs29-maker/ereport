<!-- File: frontend/src/components/paket/FormInputPekerjaanKpaSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from "../../composables/useInputPaketOultra29";

defineProps<{
  formKpa: {
    kodePaket: string;
    namaPaket: string;
    lokasiPekerjaan: string;
    tahunAnggaran: number;
    nilaiKontrak: number;
    ppkUserId: string;
    pptkUserId: string;
    namaPenyediaJasa: string;
    namaKonsultanPengawas: string;
  };
  bidangAktif: string;
  daftarPpkBidang: any[];
  daftarPptkBidang: any[];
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
    class="bg-slate-50 border border-slate-200 p-5 space-y-4 text-xs"
  >
    <div class="font-extrabold text-slate-900 uppercase tracking-wide">
      Input Pekerjaan &amp; Pilih PPK &bull; PPTK &bull; Pembantu PPTK
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div>
        <label class="block font-bold text-slate-700 mb-1"
          >Kode Pekerjaan / Sub-Kegiatan</label
        >
        <input
          v-model="formKpa.kodePaket"
          type="text"
          required
          placeholder="BM-2026-001"
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        />
      </div>

      <div class="md:col-span-2">
        <label class="block font-bold text-slate-700 mb-1"
          >Judul Pekerjaan yang Dilaksanakan</label
        >
        <input
          v-model="formKpa.namaPaket"
          type="text"
          required
          placeholder="Peningkatan Jalan Poros Kecamatan Kundur..."
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        />
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1"
          >Nilai Kontrak / Pagu (Rp)</label
        >
        <input
          v-model.number="formKpa.nilaiKontrak"
          type="number"
          min="0"
          step="1000"
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div>
        <label class="block font-bold text-slate-700 mb-1"
          >Lokasi Pekerjaan (Opsional)</label
        >
        <input
          v-model="formKpa.lokasiPekerjaan"
          type="text"
          placeholder="Kec. Tebing / Karimun"
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        />
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1">
          Pilih PPK (Bidang {{ bidangAktif }})
        </label>
        <select
          v-model="formKpa.ppkUserId"
          required
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        >
          <option value="" disabled>-- Pilih PPK --</option>
          <option
            v-for="ppk in daftarPpkBidang"
            :key="ppk.id"
            :value="ppk.id"
          >
            {{ ppk.namaLengkap }} (NIP. {{ ppk.nip }})
          </option>
        </select>
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1">
          Pilih PPTK (Bidang {{ bidangAktif }})
        </label>
        <select
          v-model="formKpa.pptkUserId"
          required
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        >
          <option value="" disabled>-- Pilih PPTK --</option>
          <option
            v-for="pptk in daftarPptkBidang"
            :key="pptk.id"
            :value="pptk.id"
          >
            {{ pptk.namaLengkap }} (NIP. {{ pptk.nip }})
          </option>
        </select>
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1">
          Penunjukan Penyedia Jasa
        </label>
        <input
          v-model="formKpa.namaPenyediaJasa"
          type="text"
          placeholder="PT / CV Penyedia Jasa..."
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        />
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1">
          Penunjukan Konsultan Pengawas
        </label>
        <input
          v-model="formKpa.namaKonsultanPengawas"
          type="text"
          placeholder="CV / PT Konsultan Pengawas..."
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        />
      </div>

      <div>
        <button
          type="submit"
          :disabled="submitting"
          class="w-full rounded-[4px] border border-blue-400/50 bg-blue-700/90 hover:bg-blue-800 backdrop-blur-md text-white px-4 py-2 font-bold shadow-sm transition cursor-pointer"
        >
          {{ submitting ? "Menyimpan..." : "+ Simpan & Tugaskan" }}
        </button>
      </div>
    </div>
  </form>
</template>
