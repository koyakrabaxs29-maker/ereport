<!-- File: frontend/src/components/akun/FormRegistrasiAkunSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DAFTAR_BIDANG_AKUN, DEVELOPER_ID_OULTRA29 } from '../../composables/useManajemenAkunOultra29';

defineProps<{
  form: {
    nip: string;
    namaLengkap: string;
    peranKode: string;
    kodeBidang: string;
    password: string;
  };
  opsiPeranTersedia: Array<{ value: string; label: string }>;
  isPA: boolean;
  submitting: boolean;
}>();

const emit = defineEmits<{
  (e: 'submit'): void;
}>();
</script>

<template>
  <form
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    @submit.prevent="emit('submit')"
    class="grid grid-cols-1 md:grid-cols-5 gap-4 items-end text-xs"
  >
    <div>
      <label class="block font-bold text-slate-700 mb-1">NIP Pegawai (Angka)</label>
      <input
        v-model="form.nip"
        type="text"
        required
        minlength="8"
        maxlength="32"
        placeholder="198501012010011001"
        class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
      />
    </div>

    <div>
      <label class="block font-bold text-slate-700 mb-1">Nama Lengkap &amp; Gelar</label>
      <input
        v-model="form.namaLengkap"
        type="text"
        required
        minlength="3"
        placeholder="Ir. Budi Santoso, ST"
        class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
      />
    </div>

    <div>
      <label class="block font-bold text-slate-700 mb-1">Jabatan / Peran Sistem</label>
      <select
        v-model="form.peranKode"
        required
        class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
      >
        <option v-for="opsi in opsiPeranTersedia" :key="opsi.value" :value="opsi.value">
          {{ opsi.label }}
        </option>
      </select>
    </div>

    <div>
      <label class="block font-bold text-slate-700 mb-1">Bidang Teknis</label>
      <select
        v-model="form.kodeBidang"
        :disabled="!isPA"
        required
        class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-600"
      >
        <option v-for="b in DAFTAR_BIDANG_AKUN" :key="b.kode" :value="b.kode">
          {{ b.kode }} • {{ b.nama }}
        </option>
      </select>
    </div>

    <div>
      <label class="block font-bold text-slate-700 mb-1">Kata Sandi Awal (Min. 8 Karakter)</label>
      <div class="flex gap-2">
        <input
          v-model="form.password"
          type="password"
          required
          minlength="8"
          placeholder="********"
          class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
        />
        <button
          type="submit"
          :disabled="submitting"
          class="rounded-[4px] border border-blue-400/50 bg-blue-700/90 hover:bg-blue-800 backdrop-blur-md text-white font-bold px-4 py-2 whitespace-nowrap shadow-sm transition cursor-pointer"
        >
          {{ submitting ? 'Menyimpan...' : '+ Daftarkan' }}
        </button>
      </div>
    </div>
  </form>
</template>
