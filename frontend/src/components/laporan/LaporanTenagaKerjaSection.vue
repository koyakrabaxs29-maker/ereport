<!-- File: frontend/src/components/laporan/LaporanTenagaKerjaSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface BarisTenagaKerjaOultra29 {
  jabatan: string;
  pria: number;
  wanita: number;
  keterangan: string;
}

export interface BarisBahanAlatOultra29 {
  jenis: "BAHAN" | "PERALATAN";
  nama: string;
  satuan: string;
  jumlah: number;
  kondisi: string;
}

const props = defineProps<{
  tenagaKerjaPria: number;
  tenagaKerjaWanita: number;
}>();

const emit = defineEmits<{
  (e: "update:totalPria", val: number): void;
  (e: "update:totalWanita", val: number): void;
  (e: "update:detailTenagaBahanAlat", payload: {
    daftarTenaga: BarisTenagaKerjaOultra29[];
    daftarBahanAlat: BarisBahanAlatOultra29[];
  }): void;
}>();

const daftarTenaga = ref<BarisTenagaKerjaOultra29[]>([
  { jabatan: "Site Manager / Pelaksana Lapangan", pria: 1, wanita: 0, keterangan: "Pengendalian teknis lapangan" },
  { jabatan: "Mandor & Kepala Tukang", pria: 2, wanita: 0, keterangan: "Pengawasan regu kerja" },
  { jabatan: "Tukang Batu / Kayu / Besi", pria: 5, wanita: 0, keterangan: "Pekerjaan konstruksi utama" },
  { jabatan: "Pekerja / Pembantu Tukang", pria: 5, wanita: 2, keterangan: "Galian, langsir material & perapihan" },
  { jabatan: "Operator Alat Berat / Mekanik", pria: 1, wanita: 0, keterangan: "Operasional excavator / pompa" },
]);

const daftarBahanAlat = ref<BarisBahanAlatOultra29[]>([
  { jenis: "BAHAN", nama: "Batu Kali / Batu Bronjong", satuan: "M3", jumlah: 45, kondisi: "Tersedia di lokasi" },
  { jenis: "BAHAN", nama: "Kawat Bronjong Pabrikasi / Geotekstil", satuan: "Unit/Roll", jumlah: 20, kondisi: "Baik & terpasang" },
  { jenis: "PERALATAN", nama: "Excavator Standar & Pompa Dewatering", satuan: "Unit", jumlah: 2, kondisi: "Beroperasi normal" },
]);

const rekapTenaga = computed(() =>
  daftarTenaga.value.reduce(
    (acc, r) => {
      acc.pria += Number(r.pria || 0);
      acc.wanita += Number(r.wanita || 0);
      return acc;
    },
    { pria: 0, wanita: 0 },
  ),
);

watch(
  [daftarTenaga, daftarBahanAlat],
  () => {
    emit("update:totalPria", rekapTenaga.value.pria);
    emit("update:totalWanita", rekapTenaga.value.wanita);
    emit("update:detailTenagaBahanAlat", {
      daftarTenaga: daftarTenaga.value,
      daftarBahanAlat: daftarBahanAlat.value,
    });
  },
  { deep: true, immediate: true },
);

const tambahBarisTenaga = () => {
  daftarTenaga.value.push({ jabatan: "", pria: 0, wanita: 0, keterangan: "" });
};

const tambahBarisBahanAlat = () => {
  daftarBahanAlat.value.push({ jenis: "BAHAN", nama: "", satuan: "Unit", jumlah: 0, kondisi: "Baik" });
};
</script>

<template>
  <div class="border border-slate-200 rounded-[4px] bg-slate-50/70 p-4 space-y-4 text-xs">
    <div class="border-b border-slate-200 pb-2.5 flex flex-wrap items-center justify-between gap-2">
      <div>
        <span class="text-[11px] font-mono uppercase font-bold text-blue-900">
          Formulir Terintegrasi FRM-DPUPR-KRM-02B
        </span>
        <h3 class="text-sm font-extrabold text-slate-900">
          Mobilisasi Tenaga Kerja, Bahan Material &amp; Peralatan Mingguan
        </h3>
      </div>
      <div class="px-3 py-1 rounded-[4px] bg-blue-900 text-white font-bold">
        Total Personel: {{ rekapTenaga.pria + rekapTenaga.wanita }} Orang ({{ rekapTenaga.pria }} L / {{ rekapTenaga.wanita }} P)
      </div>
    </div>

    <!-- Tabel 1: Tenaga Kerja -->
    <div class="space-y-2">
      <div class="flex items-center justify-between">
        <h4 class="font-bold text-slate-800 uppercase">A. Rincian Tenaga Kerja Lapangan</h4>
        <button
          type="button"
          @click="tambahBarisTenaga"
          class="px-2.5 py-1 rounded-[4px] border border-blue-600 text-blue-900 hover:bg-blue-50 font-bold cursor-pointer"
        >
          + Tambah Klasifikasi
        </button>
      </div>
      <div class="overflow-x-auto border border-slate-300 rounded-[4px] bg-white">
        <table class="w-full border-collapse">
          <thead class="bg-slate-800 text-white">
            <tr>
              <th class="p-2 border border-slate-600 w-10">No.</th>
              <th class="p-2 border border-slate-600 text-left">Klasifikasi / Jabatan Tenaga Kerja</th>
              <th class="p-2 border border-slate-600 w-24">Laki-Laki</th>
              <th class="p-2 border border-slate-600 w-24">Perempuan</th>
              <th class="p-2 border border-slate-600 w-24">Jumlah</th>
              <th class="p-2 border border-slate-600 text-left">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in daftarTenaga" :key="idx" class="border-b border-slate-200">
              <td class="p-1.5 border border-slate-200 text-center">{{ idx + 1 }}</td>
              <td class="p-1.5 border border-slate-200">
                <input v-model="row.jabatan" type="text" class="w-full px-2 py-1 border border-slate-300 rounded-[3px]" />
              </td>
              <td class="p-1.5 border border-slate-200">
                <input v-model.number="row.pria" type="number" min="0" class="w-full px-2 py-1 border border-slate-300 rounded-[3px] text-center" />
              </td>
              <td class="p-1.5 border border-slate-200">
                <input v-model.number="row.wanita" type="number" min="0" class="w-full px-2 py-1 border border-slate-300 rounded-[3px] text-center" />
              </td>
              <td class="p-1.5 border border-slate-200 text-center font-bold bg-slate-50">
                {{ Number(row.pria || 0) + Number(row.wanita || 0) }}
              </td>
              <td class="p-1.5 border border-slate-200">
                <input v-model="row.keterangan" type="text" class="w-full px-2 py-1 border border-slate-300 rounded-[3px]" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tabel 2: Bahan & Peralatan -->
    <div class="space-y-2">
      <div class="flex items-center justify-between">
        <h4 class="font-bold text-slate-800 uppercase">B. Mobilisasi Bahan Material &amp; Peralatan Kerja</h4>
        <button
          type="button"
          @click="tambahBarisBahanAlat"
          class="px-2.5 py-1 rounded-[4px] border border-blue-600 text-blue-900 hover:bg-blue-50 font-bold cursor-pointer"
        >
          + Tambah Bahan / Alat
        </button>
      </div>
      <div class="overflow-x-auto border border-slate-300 rounded-[4px] bg-white">
        <table class="w-full border-collapse">
          <thead class="bg-slate-800 text-white">
            <tr>
              <th class="p-2 border border-slate-600 w-10">No.</th>
              <th class="p-2 border border-slate-600 w-28">Kategori</th>
              <th class="p-2 border border-slate-600 text-left">Nama Bahan / Jenis Peralatan</th>
              <th class="p-2 border border-slate-600 w-24">Satuan</th>
              <th class="p-2 border border-slate-600 w-24">Volume/Unit</th>
              <th class="p-2 border border-slate-600 text-left">Status / Kondisi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in daftarBahanAlat" :key="idx" class="border-b border-slate-200">
              <td class="p-1.5 border border-slate-200 text-center">{{ idx + 1 }}</td>
              <td class="p-1.5 border border-slate-200">
                <select v-model="item.jenis" class="w-full px-1.5 py-1 border border-slate-300 rounded-[3px] bg-white">
                  <option value="BAHAN">BAHAN</option>
                  <option value="PERALATAN">PERALATAN</option>
                </select>
              </td>
              <td class="p-1.5 border border-slate-200">
                <input v-model="item.nama" type="text" class="w-full px-2 py-1 border border-slate-300 rounded-[3px]" />
              </td>
              <td class="p-1.5 border border-slate-200">
                <input v-model="item.satuan" type="text" class="w-full px-2 py-1 border border-slate-300 rounded-[3px] text-center" />
              </td>
              <td class="p-1.5 border border-slate-200">
                <input v-model.number="item.jumlah" type="number" step="0.01" min="0" class="w-full px-2 py-1 border border-slate-300 rounded-[3px] text-right" />
              </td>
              <td class="p-1.5 border border-slate-200">
                <input v-model="item.kondisi" type="text" class="w-full px-2 py-1 border border-slate-300 rounded-[3px]" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
