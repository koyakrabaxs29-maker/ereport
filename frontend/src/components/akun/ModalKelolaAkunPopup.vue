<!-- File: frontend/src/components/akun/ModalKelolaAkunPopup.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DAFTAR_BIDANG_AKUN, DEVELOPER_ID_OULTRA29 } from '../../composables/useManajemenAkunOultra29';

defineProps<{
  popupAkunTerpilih: any | null;
  modePopup: 'MENU' | 'EDIT' | 'KONFIRMASI_DELETE';
  formEdit: {
    id: string;
    nip: string;
    namaLengkap: string;
    peranKode: string;
    kodeBidang: string;
    isActive: boolean;
    passwordBaru: string;
  };
  isPA: boolean;
  submitting: boolean;
  pesanErrorPopup: string;
}>();

const emit = defineEmits<{
  (e: 'tutup'): void;
  (e: 'masuk-edit'): void;
  (e: 'ubah-mode', mode: 'MENU' | 'EDIT' | 'KONFIRMASI_DELETE'): void;
  (e: 'simpan-edit'): void;
  (e: 'konfirmasi-hapus'): void;
}>();
</script>

<template>
  <div
    v-if="popupAkunTerpilih"
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
  >
    <!-- TAMPILAN 1: MENU PILIHAN EDIT / DELETE / CANCEL -->
    <div
      v-if="modePopup === 'MENU'"
      class="w-full max-w-sm rounded-[4px] border border-white/40 bg-white/95 backdrop-blur-md shadow-2xl p-5 space-y-4 text-xs"
    >
      <div class="border-b border-slate-200 pb-3">
        <div class="font-mono text-[11px] font-bold uppercase text-blue-900">
          Opsi Pengelolaan Akun ({{ popupAkunTerpilih.peranKode }})
        </div>
        <div class="text-sm font-extrabold text-slate-900 mt-1">
          {{ popupAkunTerpilih.namaLengkap }}
        </div>
        <div class="font-mono text-slate-600 mt-0.5">
          NIP. {{ popupAkunTerpilih.nip }}
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <button
          type="button"
          class="w-full rounded-[4px] border border-blue-400/50 bg-blue-700/90 hover:bg-blue-800 backdrop-blur-md text-white font-bold py-2.5 px-4 transition cursor-pointer"
          @click="emit('masuk-edit')"
        >
          Edit Data Akun
        </button>

        <button
          type="button"
          class="w-full rounded-[4px] border border-rose-400/50 bg-rose-600/90 hover:bg-rose-700 backdrop-blur-md text-white font-bold py-2.5 px-4 transition cursor-pointer"
          @click="emit('ubah-mode', 'KONFIRMASI_DELETE')"
        >
          Delete Akun
        </button>

        <button
          type="button"
          class="w-full rounded-[4px] border border-slate-300 bg-slate-100/90 hover:bg-slate-200 backdrop-blur-md text-slate-800 font-bold py-2.5 px-4 transition cursor-pointer"
          @click="emit('tutup')"
        >
          Cancel
        </button>
      </div>
    </div>

    <!-- TAMPILAN 2: FORM EDIT AKUN -->
    <form
      v-else-if="modePopup === 'EDIT'"
      @submit.prevent="emit('simpan-edit')"
      class="w-full max-w-md rounded-[4px] border border-white/40 bg-white/95 backdrop-blur-md shadow-2xl p-5 space-y-4 text-xs"
    >
      <div class="border-b border-slate-200 pb-3">
        <div class="font-mono text-[11px] font-bold uppercase text-blue-900">
          Edit Data Akun ({{ formEdit.peranKode }})
        </div>
        <div class="text-sm font-extrabold text-slate-900 mt-0.5">
          Perbarui Informasi Pejabat / Pelaksana
        </div>
      </div>

      <div
        v-if="pesanErrorPopup"
        class="rounded-[4px] border border-rose-300 bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-900"
      >
        {{ pesanErrorPopup }}
      </div>

      <div class="space-y-3">
        <div>
          <label class="block font-bold text-slate-700 mb-1">NIP Pegawai (Angka)</label>
          <input
            v-model="formEdit.nip"
            autocomplete="off"
            type="text"
            required
            minlength="8"
            maxlength="32"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
          />
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">Nama Lengkap &amp; Gelar</label>
          <input
            v-model="formEdit.namaLengkap"
            autocomplete="off"
            type="text"
            required
            minlength="3"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
          />
        </div>

        <div v-if="isPA && formEdit.peranKode === 'KPA'">
          <label class="block font-bold text-slate-700 mb-1">Bidang Teknis</label>
          <select
            v-model="formEdit.kodeBidang"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
          >
            <option v-for="b in DAFTAR_BIDANG_AKUN" :key="b.kode" :value="b.kode">
              {{ b.kode }} • {{ b.nama }}
            </option>
          </select>
        </div>

        <div v-if="formEdit.peranKode !== 'PA'">
          <label class="block font-bold text-slate-700 mb-1">Status Keaktifan Akun</label>
          <select
            v-model="formEdit.isActive"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
          >
            <option :value="true">AKTIF</option>
            <option :value="false">NONAKTIF</option>
          </select>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">
            Kata Sandi Baru (Kosongkan jika tidak diubah)
          </label>
          <input
            v-model="formEdit.passwordBaru"
            type="password"
            minlength="8"
            placeholder="Minimal 8 karakter..."
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 bg-white text-slate-900"
          />
        </div>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button
          type="button"
          class="rounded-[4px] border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-4 py-2 transition cursor-pointer"
          @click="emit('tutup')"
        >
          Cancel
        </button>
        <button
          type="submit"
          :disabled="submitting"
          class="rounded-[4px] border border-blue-400/50 bg-blue-700/90 hover:bg-blue-800 text-white font-bold px-4 py-2 transition cursor-pointer"
        >
          {{ submitting ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
      </div>
    </form>

    <!-- TAMPILAN 3: KONFIRMASI DELETE AKUN -->
    <div
      v-else-if="modePopup === 'KONFIRMASI_DELETE'"
      class="w-full max-w-sm rounded-[4px] border border-rose-300 bg-white/95 backdrop-blur-md shadow-2xl p-5 space-y-4 text-xs"
    >
      <div class="border-b border-slate-200 pb-3">
        <div class="font-mono text-[11px] font-bold uppercase text-rose-700">
          Konfirmasi Hapus Akun
        </div>
        <div class="text-sm font-extrabold text-slate-900 mt-1">
          Hapus {{ popupAkunTerpilih.namaLengkap }}?
        </div>
        <p class="text-slate-600 mt-1">
          NIP {{ popupAkunTerpilih.nip }} ({{ popupAkunTerpilih.peranKode }}) akan dihapus dari daftar akun sistem.
        </p>
      </div>

      <div class="flex justify-end gap-2">
        <button
          type="button"
          class="rounded-[4px] border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-4 py-2 transition cursor-pointer"
          @click="emit('tutup')"
        >
          Cancel
        </button>
        <button
          type="button"
          :disabled="submitting"
          class="rounded-[4px] border border-rose-400/50 bg-rose-600/90 hover:bg-rose-700 text-white font-bold px-4 py-2 transition cursor-pointer"
          @click="emit('konfirmasi-hapus')"
        >
          {{ submitting ? 'Menghapus...' : 'Ya, Delete Akun' }}
        </button>
      </div>
    </div>
  </div>
</template>
