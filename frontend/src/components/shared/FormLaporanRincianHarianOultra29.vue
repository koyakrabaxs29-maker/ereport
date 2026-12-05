<!-- File: frontend/src/components/shared/FormLaporanRincianHarianOultra29.vue -->
<!-- Developer ID: Oultra29 | Sub-komponen Rincian Laporan Harian DPUPR Karimun -->
<script setup lang="ts">
export interface ItemTenagaKerjaHarianRincian {
  keahlian: string;
  jumlah: number;
}

export interface ItemBahanBangunanHarianRincian {
  uraian: string;
  masuk: string;
  diterima: string;
  ditolak: string;
}

defineProps<{
  isModeLaporanHarian: boolean;
  namaPelapor: string;
  nipPelapor: string;
  catatanHarianKhusus: string;
  tenagaKerjaHarian: ItemTenagaKerjaHarianRincian[];
  statusPekerjaHarianOultra29: string;
  bahanBangunanHarian: ItemBahanBangunanHarianRincian[];
  tambahBarisTenagaKerjaOultra29: () => void;
  hapusBarisTenagaKerjaOultra29: (idx: number) => void;
  resetTenagaKerjaOultra29: () => void;
  simpanTemplateTenagaKerjaOultra29: () => void;
  tambahBarisBahanHarianOultra29: () => void;
}>();

const tanggalPickerHarian = defineModel<string>("tanggalPickerHarian", { default: "" });
const jamMulaiHarian = defineModel<string>("jamMulaiHarian", { default: "" });
const jamSelesaiHarian = defineModel<string>("jamSelesaiHarian", { default: "" });
const cuacaHarian = defineModel<string>("cuacaHarian", { default: "Cerah" });
const peralatanKerjaHarian = defineModel<string>("peralatanKerjaHarian", { default: "" });
</script>

<template>
      <!-- Rincian Laporan Harian (Oultra29) - Tampil di bagian bawah menggantikan form/tabel mingguan bobot -->
      <div
        v-if="isModeLaporanHarian"
        :data-dev-id="'Oultra29'"
        class="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <h4 class="text-xs font-bold uppercase tracking-wide text-slate-800">
            Rincian Laporan Harian (Tenaga Kerja, Bahan Bangunan, Peralatan &amp; Waktu)
          </h4>
          <span class="text-xs text-slate-600">
            Pengesahan Pembantu PPTK: <strong>{{ namaPelapor || "-" }}</strong> ({{ nipPelapor || "-" }})
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Catatan Pada Hari Ini</span>
            <div class="space-y-1" :data-dev-id="'Oultra29'">
              <input
                v-model="tanggalPickerHarian"
                type="date"
                class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <div class="rounded border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                {{ catatanHarianKhusus || "-" }}
              </div>
            </div>
          </label>
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Jam Mulai (WIB)</span>
            <input v-model="jamMulaiHarian" type="time" class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
          </label>
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Jam Selesai (WIB)</span>
            <input v-model="jamSelesaiHarian" type="time" class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
          </label>
          <label class="text-xs font-semibold text-slate-700 space-y-1">
            <span>Cuaca</span>
            <select v-model="cuacaHarian" :data-dev-id="'Oultra29'" class="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
              <option value="Cerah">Cerah</option>
              <option value="Hujan">Hujan</option>
            </select>
          </label>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="rounded border border-slate-200 bg-white p-3 space-y-2" :data-dev-id="'Oultra29'">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <div class="text-xs font-bold uppercase text-slate-800">Tenaga Kerja</div>
                <span v-if="statusPekerjaHarianOultra29" class="text-[11px] font-medium text-emerald-700">
                  ({{ statusPekerjaHarianOultra29 }})
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  @click="tambahBarisTenagaKerjaOultra29"
                  class="rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800 cursor-pointer"
                >
                  + Baris
                </button>
                <button
                  type="button"
                  @click="simpanTemplateTenagaKerjaOultra29"
                  class="rounded bg-slate-800 hover:bg-slate-700 px-2.5 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  @click="resetTenagaKerjaOultra29"
                  class="rounded border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <table class="w-full border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100">
                  <th class="border border-slate-200 px-2 py-1 text-center w-20">JUMLAH</th>
                  <th class="border border-slate-200 px-2 py-1 text-left">KEAHLIAN</th>
                  <th class="border border-slate-200 px-1.5 py-1 text-center w-8"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="tenagaKerjaHarian.length === 0">
                  <td colspan="3" class="border border-slate-200 px-2 py-3 text-center text-[11px] text-slate-500">
                    Daftar pekerja kosong. Klik <strong>+ Baris</strong> untuk mengisi sesuai bidang &amp; jenis pekerjaan.
                  </td>
                </tr>
                <tr v-for="(tk, idx) in tenagaKerjaHarian" :key="idx">
                  <td class="border border-slate-200 px-1.5 py-1">
                    <input
                      v-model.number="tk.jumlah"
                      type="number"
                      min="0"
                      class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-center text-xs"
                    />
                  </td>
                  <td class="border border-slate-200 px-1.5 py-1">
                    <input
                      v-model="tk.keahlian"
                      type="text"
                      class="w-full rounded border border-slate-300 px-2 py-0.5 text-xs"
                      placeholder="Jenis keahlian sesuai bidang/pekerjaan"
                    />
                  </td>
                  <td class="border border-slate-200 px-1 py-1 text-center">
                    <button
                      type="button"
                      @click="hapusBarisTenagaKerjaOultra29(idx)"
                      class="text-slate-500 hover:text-rose-600 font-bold text-xs cursor-pointer"
                      title="Hapus baris"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="rounded border border-slate-200 bg-white p-3 space-y-2" :data-dev-id="'Oultra29'">
            <div class="flex items-center justify-between gap-2">
              <div class="text-xs font-bold uppercase text-slate-800">Bahan Bangunan</div>
              <button
                type="button"
                @click="tambahBarisBahanHarianOultra29"
                class="rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800 cursor-pointer"
              >
                + Tambah Baris
              </button>
            </div>
            <table class="w-full border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100">
                  <th class="border border-slate-200 px-1.5 py-1 text-left">BAHAN MASUK</th>
                  <th class="border border-slate-200 px-1.5 py-1 text-left">DITERIMA</th>
                  <th class="border border-slate-200 px-1.5 py-1 text-left">DITOLAK</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(bh, idx) in bahanBangunanHarian" :key="idx">
                  <td class="border border-slate-200 p-1">
                    <div class="flex items-center gap-1">
                      <input
                        v-model="bh.uraian"
                        type="text"
                        class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                        placeholder="Nama / jenis bahan masuk"
                      />
                      <input
                        v-model="bh.masuk"
                        type="text"
                        class="w-16 shrink-0 rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                        placeholder="Jml"
                      />
                    </div>
                  </td>
                  <td class="border border-slate-200 p-1">
                    <input
                      v-model="bh.diterima"
                      type="text"
                      class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                      placeholder="-"
                    />
                  </td>
                  <td class="border border-slate-200 p-1">
                    <input
                      v-model="bh.ditolak"
                      type="text"
                      class="w-full rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                      placeholder="-"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="rounded border border-slate-200 bg-white p-3 space-y-2">
            <div class="text-xs font-bold uppercase text-slate-800">Peralatan Kerja &amp; Tanda Tangan</div>
            <label class="block text-xs font-semibold text-slate-700 space-y-1">
              <span>Peralatan Kerja</span>
              <textarea v-model="peralatanKerjaHarian" rows="3" class="w-full rounded border border-slate-300 px-2 py-1 text-xs" />
            </label>

          </div>
        </div>
      </div>
</template>
