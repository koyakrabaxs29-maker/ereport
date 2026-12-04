<!-- File: frontend/src/components/ppk/PpkRingkasanKontrakSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from "../../composables/useModulPpkOultra29";

defineProps<{
  daftarPaketPpk: any[];
  totalNilaiKontrakPpk: number;
  jumlahMenungguApproval: number;
  jumlahDisahkan: number;
  formKendaliPpk: {
    paketId: string;
    namaPaket: string;
    lokasiPekerjaan: string;
    nilaiKontrak: number;
    pengawasUserId: string;
    pptkUserId?: string;
    konsultanUserId?: string;
    penyediaJasaUserId?: string;
  };
  daftarPengawasAktif: any[];
  daftarPengawasBidang: any[];
  submitting: boolean;
  deletingPengawasId: string;
  formatRupiah: (val: number | string) => string;
}>();

const emit = defineEmits<{
  (e: "submit-kendali"): void;
  (e: "hapus-pengawas", pengawas: any): void;
  (e: "toggle-status-pengawas", pengawas: any): void;
}>();
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="space-y-6">
    <!-- Metrik Kontrak & Approval PPK -->
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <div class="rounded-[4px] border border-slate-200 bg-slate-50 p-4">
        <div class="text-[11px] font-bold uppercase text-slate-500">
          Paket Kendali PPK
        </div>
        <div class="mt-1 text-2xl font-black text-slate-900">
          {{ daftarPaketPpk.length }} Paket
        </div>
      </div>

      <div class="rounded-[4px] border border-sky-200 bg-sky-50/70 p-4">
        <div class="text-[11px] font-bold uppercase text-sky-800">
          Total Pagu / Nilai Kontrak
        </div>
        <div class="mt-1 text-lg font-black text-sky-950">
          {{ formatRupiah(totalNilaiKontrakPpk) }}
        </div>
      </div>

      <div class="rounded-[4px] border border-amber-200 bg-amber-50/70 p-4">
        <div class="text-[11px] font-bold uppercase text-amber-800">
          Siap Pengesahan Final PPK
        </div>
        <div class="mt-1 text-2xl font-black text-amber-950">
          {{ jumlahMenungguApproval }} Laporan
        </div>
      </div>

      <div class="rounded-[4px] border border-emerald-200 bg-emerald-50/70 p-4">
        <div class="text-[11px] font-bold uppercase text-emerald-800">
          Telah Disahkan PPK
        </div>
        <div class="mt-1 text-2xl font-black text-emerald-950">
          {{ jumlahDisahkan }} Laporan
        </div>
      </div>
    </div>

    <!-- Form Ganti Pembantu PPTK & Pekerjaan yang Diemban -->
    <form
      @submit.prevent="emit('submit-kendali')"
      class="rounded-[4px] border border-sky-200 bg-sky-50/40 p-4 space-y-4 text-xs"
    >
      <div class="border-b border-sky-200 pb-2">
        <div class="font-extrabold uppercase tracking-wide text-slate-900">
          Kendali PPK: Ganti Pembantu PPTK / Pengawas &amp; Pekerjaan yang Diemban
        </div>
        <p class="text-[11px] text-slate-600 mt-0.5">
          Pilih paket untuk mengganti personil Pembantu PPTK / Pengawas Lapangan sekaligus memperbarui judul/lokasi pekerjaan yang diemban.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            1. Pilih Paket Kontrak Tanggung Jawab PPK
          </label>
          <select
            v-model="formKendaliPpk.paketId"
            required
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-slate-900"
          >
            <option value="" disabled>-- Pilih Paket Pekerjaan --</option>
            <option
              v-for="pkt in daftarPaketPpk"
              :key="pkt.id"
              :value="pkt.id"
            >
              [{{ pkt.kodePaket }}] {{ pkt.namaPaket }}
            </option>
          </select>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">
            2. Ganti / Tetapkan Pembantu PPTK (Pengawas Lapangan)
          </label>
          <select
            v-model="formKendaliPpk.pengawasUserId"
            required
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-slate-900"
          >
            <option value="" disabled>-- Pilih Pembantu PPTK / Pengawas --</option>
            <option
              v-for="pgw in daftarPengawasAktif"
              :key="pgw.id"
              :value="pgw.id"
            >
              {{ pgw.namaLengkap }} (NIP. {{ pgw.nip }})
            </option>
          </select>
        </div>

        <div class="md:col-span-2">
          <label class="block font-bold text-slate-700 mb-1">
            3. Pekerjaan yang Diemban (Nama / Uraian Paket Pekerjaan)
          </label>
          <input
            v-model="formKendaliPpk.namaPaket"
            type="text"
            required
            :disabled="!formKendaliPpk.paketId"
            placeholder="Pilih paket terlebih dahulu untuk mengubah rincian pekerjaan..."
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-slate-900 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">
            4. Lokasi Pekerjaan
          </label>
          <input
            v-model="formKendaliPpk.lokasiPekerjaan"
            type="text"
            :disabled="!formKendaliPpk.paketId"
            placeholder="Kecamatan / Kelurahan lokasi pekerjaan"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-slate-900 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">
            5. Nilai Kontrak / Adendum (Rp)
          </label>
          <input
            v-model.number="formKendaliPpk.nilaiKontrak"
            type="number"
            min="0"
            :disabled="!formKendaliPpk.paketId"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-slate-900 disabled:bg-slate-100"
          />
        </div>
      </div>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="submitting || !formKendaliPpk.paketId"
          class="rounded-[4px] border border-blue-400/50 bg-blue-700/90 hover:bg-blue-800 disabled:opacity-50 backdrop-blur-md text-white font-bold px-5 py-2 transition cursor-pointer"
        >
          {{
            submitting
              ? "Menyimpan Perubahan..."
              : "Simpan Perubahan Pekerjaan & Pembantu PPTK"
          }}
        </button>
      </div>
    </form>

    <!-- Daftar Kontrak Paket Kendali PPK -->
    <div class="overflow-x-auto border border-slate-200 rounded-[4px]">
      <table class="w-full text-left text-xs border-collapse">
        <thead class="bg-slate-100 text-slate-800 uppercase font-bold border-b border-slate-200">
          <tr>
            <th class="px-4 py-2.5">Kode Paket</th>
            <th class="px-4 py-2.5">Pekerjaan yang Diemban</th>
            <th class="px-4 py-2.5">Nilai Kontrak</th>
            <th class="px-4 py-2.5">PPTK</th>
            <th class="px-4 py-2.5">Pembantu PPTK / Pengawas</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-if="daftarPaketPpk.length === 0">
            <td colspan="5" class="px-4 py-4 text-center text-slate-500">
              Belum ada paket kontrak yang ditugaskan kepada Anda sebagai PPK.
            </td>
          </tr>
          <tr v-for="pkt in daftarPaketPpk" :key="pkt.id" class="hover:bg-slate-50">
            <td class="px-4 py-2.5 font-mono font-bold text-slate-800">
              {{ pkt.kodePaket }}
            </td>
            <td class="px-4 py-2.5">
              <div class="font-semibold text-slate-900">{{ pkt.namaPaket }}</div>
              <div v-if="pkt.lokasiPekerjaan" class="text-[11px] text-slate-500">
                Lokasi: {{ pkt.lokasiPekerjaan }}
              </div>
            </td>
            <td class="px-4 py-2.5 font-mono font-bold text-sky-900">
              {{ formatRupiah(pkt.nilaiKontrak) }}
            </td>
            <td class="px-4 py-2.5 text-slate-700">
              {{ pkt.pptk?.namaLengkap || "-" }}
            </td>
            <td class="px-4 py-2.5">
              <span
                v-if="pkt.pengawas?.namaLengkap"
                class="font-bold text-emerald-800"
              >
                {{ pkt.pengawas.namaLengkap }}
              </span>
              <span v-else class="italic text-amber-700">
                Belum ditetapkan
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Manajemen & Penghapusan Akun Pembantu PPTK / Pengawas Lapangan -->
    <div class="rounded-[4px] border border-slate-200 bg-white p-4 space-y-3 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div>
          <h3 class="font-extrabold uppercase tracking-wide text-slate-900">
            Kelola &amp; Hapus Akun Pembantu PPTK / Pengawas Lapangan (Wewenang PPK)
          </h3>
          <p class="text-[11px] text-slate-500">
            PPK berwenang menonaktifkan atau menghapus akun Pembantu PPTK / Pengawas Lapangan di bidangnya.
          </p>
        </div>
        <span class="rounded-[4px] bg-slate-100 px-2.5 py-1 font-bold text-slate-700">
          Total: {{ daftarPengawasBidang.length }} Akun
        </span>
      </div>

      <div class="overflow-x-auto border border-slate-200 rounded-[4px]">
        <table class="w-full text-left text-xs border-collapse">
          <thead class="bg-slate-100 text-slate-800 uppercase font-bold border-b border-slate-200">
            <tr>
              <th class="px-4 py-2">NIP</th>
              <th class="px-4 py-2">Nama Pembantu PPTK / Pengawas</th>
              <th class="px-4 py-2">Status Akun</th>
              <th class="px-4 py-2 text-right">Tindakan PPK</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr v-if="daftarPengawasBidang.length === 0">
              <td colspan="4" class="px-4 py-4 text-center text-slate-500">
                Belum ada akun Pembantu PPTK / Pengawas Lapangan pada bidang ini.
              </td>
            </tr>
            <tr
              v-for="pgw in daftarPengawasBidang"
              :key="pgw.id"
              class="hover:bg-slate-50"
            >
              <td class="px-4 py-2 font-mono font-bold text-slate-800">
                {{ pgw.nip }}
              </td>
              <td class="px-4 py-2 font-semibold text-slate-900">
                {{ pgw.namaLengkap }}
              </td>
              <td class="px-4 py-2">
                <span
                  class="rounded-[4px] px-2 py-0.5 text-[11px] font-bold"
                  :class="
                    pgw.isActive
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-slate-200 text-slate-700'
                  "
                >
                  {{ pgw.isActive ? "AKTIF" : "NONAKTIF" }}
                </span>
              </td>
              <td class="px-4 py-2 text-right space-x-2">
                <button
                  type="button"
                  :disabled="deletingPengawasId === pgw.id"
                  class="rounded-[4px] border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 font-bold text-amber-900 transition cursor-pointer"
                  @click="emit('toggle-status-pengawas', pgw)"
                >
                  {{ pgw.isActive ? "Nonaktifkan" : "Aktifkan" }}
                </button>
                <button
                  type="button"
                  :disabled="deletingPengawasId === pgw.id"
                  class="rounded-[4px] border border-rose-300 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 font-bold text-rose-800 transition cursor-pointer"
                  @click="emit('hapus-pengawas', pgw)"
                >
                  {{ deletingPengawasId === pgw.id ? "Menghapus..." : "Hapus Akun" }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
