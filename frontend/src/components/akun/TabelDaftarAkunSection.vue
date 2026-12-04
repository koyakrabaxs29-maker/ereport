<!-- File: frontend/src/components/akun/TabelDaftarAkunSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from '../../composables/useManajemenAkunOultra29';

defineProps<{
  loading: boolean;
  daftarPengguna: any[];
}>();

const emit = defineEmits<{
  (e: 'klik-akun', userItem: any): void;
}>();
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="overflow-x-auto border border-slate-200">
    <table class="w-full text-left text-xs border-collapse">
      <thead class="bg-slate-100 text-slate-800 uppercase font-bold border-b border-slate-200">
        <tr>
          <th class="px-4 py-2.5">NIP</th>
          <th class="px-4 py-2.5">Nama Lengkap (Klik Nama untuk Edit / Delete)</th>
          <th class="px-4 py-2.5">Peran</th>
          <th class="px-4 py-2.5">Bidang</th>
          <th class="px-4 py-2.5">Status</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-200">
        <tr v-if="loading">
          <td colspan="5" class="px-4 py-4 text-center text-slate-500">Memuat data akun...</td>
        </tr>
        <tr v-else-if="daftarPengguna.length === 0">
          <td colspan="5" class="px-4 py-4 text-center text-slate-500">
            Belum ada akun terdaftar pada ruang lingkup ini.
          </td>
        </tr>
        <tr v-for="u in daftarPengguna" :key="u.id" class="hover:bg-slate-50">
          <td class="px-4 py-2.5 font-mono text-slate-700">{{ u.nip }}</td>
          <td class="px-4 py-2.5">
            <button
              type="button"
              class="text-left font-bold text-slate-900 hover:text-blue-800 hover:underline decoration-blue-700 underline-offset-4 cursor-pointer transition"
              @click="emit('klik-akun', u)"
            >
              {{ u.namaLengkap }}
            </button>
          </td>
          <td class="px-4 py-2.5 font-bold text-blue-900">{{ u.peranKode }}</td>
          <td class="px-4 py-2.5">
            {{ u.bidang ? `${u.bidang.kodeBidang} • ${u.bidang.namaBidang}` : 'LINTAS BIDANG (PA)' }}
          </td>
          <td class="px-4 py-2.5">
            <span
              class="rounded-[4px] px-2 py-0.5 text-[11px] font-bold"
              :class="u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'"
            >
              {{ u.isActive ? 'AKTIF' : 'NONAKTIF' }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
