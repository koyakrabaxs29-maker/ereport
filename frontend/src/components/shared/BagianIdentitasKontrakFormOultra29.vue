<script setup lang="ts">
// Developer ID: Oultra29 | Sub-komponen Bagian 2-3B identitas kontrak, lokasi & pejabat FormLaporanDPUPR
defineProps<{
  form: Record<string, any>;
  pejabatSistemOultra29: Record<string, any>;
  isModeTenagaKerja: boolean;
  isModeLaporanBulanan: boolean;
  isModeTimeSchedule: boolean;
  ambilKoordinatGps: () => void;
}>();
</script>

<template>
  <div class="space-y-5">
      <!-- 2. Data Kontrak, Tanggal Laporan & Progres Fisik [Oultra29] -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Nomor Kontrak/Surat Perjanjian Kerja</label
          >
          <input
            v-model="form.nomorSpkKontrak"
            type="text"
            placeholder="00/000/000"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 font-mono"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Tanggal Kontrak</label
          >
          <input
            v-model="form.tanggalSpkKontrak"
            type="text"
            placeholder="00 xx 0000"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1"
            >Tanggal Laporan</label
          >
          <input
            v-model="form.tanggalLaporan"
            type="date"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            Progres Fisik Kumulatif (%)
          </label>
          <input
            v-model.number="form.progresFisik"
            :readonly="!isModeTenagaKerja && !isModeLaporanBulanan && !isModeTimeSchedule"
            type="number"
            min="0"
            max="100"
            step="0.01"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2 font-extrabold text-blue-950 bg-blue-50/60"
          />
        </div>
      </div>

      <!-- 3. Judul Pekerjaan, Lokasi Kegiatan & Koordinat GPS [Oultra29] -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs items-end">
        <div class="md:col-span-4">
          <label class="block font-bold text-slate-700 mb-1"
            >Judul Pekerjaan</label
          >
          <input
            v-model="form.namaPaket"
            type="text"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div class="md:col-span-4">
          <label class="block font-bold text-slate-700 mb-1"
            >Lokasi Kegiatan</label
          >
          <input
            v-model="form.lokasiKegiatan"
            type="text"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div class="md:col-span-3">
          <label class="block font-bold text-slate-700 mb-1"
            >Koordinat GPS</label
          >
          <div class="flex gap-1">
            <input
              v-model.number="form.latitude"
              type="number"
              step="any"
              placeholder="Lat"
              class="w-1/2 rounded-[4px] border border-slate-300 px-2 py-2"
            />
            <input
              v-model.number="form.longitude"
              type="number"
              step="any"
              placeholder="Lng"
              class="w-1/2 rounded-[4px] border border-slate-300 px-2 py-2"
            />
          </div>
        </div>
        <div class="md:col-span-1">
          <button
            type="button"
            @click="ambilKoordinatGps"
            class="w-full rounded-[4px] border border-sky-300 bg-sky-50 px-2 py-2 font-bold text-sky-900 hover:bg-sky-100"
          >
            GPS
          </button>
        </div>
      </div>

      <!-- 3B. Penyedia Jasa, Konsultan Pengawas & Pejabat Sistem [Oultra29] -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
        <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <p class="font-bold text-slate-800 uppercase text-[11px]">Penyedia Jasa (CV/PT)</p>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Perusahaan (CV/PT)</label>
            <input
              v-model="form.namaPenyediaJasa"
              type="text"
              placeholder="CV / PT Penyedia Jasa"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Direktur</label>
            <input
              v-model="form.namaDirekturPenyedia"
              type="text"
              placeholder="Nama Direktur Penyedia Jasa"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Pelaksana Lapangan</label>
            <input
              v-model="form.namaPelaksanaTeknis"
              type="text"
              placeholder="Nama Pelaksana Lapangan"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Pengawas Lapangan</label>
            <input
              v-model="form.namaPengawasLapangan"
              type="text"
              placeholder="Nama Pengawas Lapangan"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
        </div>

        <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <p class="font-bold text-slate-800 uppercase text-[11px]">Konsultan Pengawas (CV/PT)</p>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Perusahaan (CV/PT)</label>
            <input
              v-model="form.namaKonsultanPengawas"
              type="text"
              placeholder="CV / PT Konsultan Pengawas"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Direktur</label>
            <input
              v-model="form.namaDirekturKonsultan"
              type="text"
              placeholder="Nama Direktur Konsultan Pengawas"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Supervisi Engineering</label>
            <input
              v-model="form.namaSupervisiEngineering"
              type="text"
              placeholder="Nama Supervisi Engineering"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Inspector</label>
            <input
              v-model="form.namaInspector"
              type="text"
              placeholder="Nama Inspector"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
            />
          </div>
        </div>

        <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <p class="font-bold text-slate-800 uppercase text-[11px]">Pejabat Sesuai Sistem</p>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama PPK (Sistem)</label>
            <input
              :value="pejabatSistemOultra29.namaPpk"
              type="text"
              readonly
              class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-slate-700 font-medium"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama PPTK (Sistem)</label>
            <input
              :value="pejabatSistemOultra29.namaPptk"
              type="text"
              readonly
              class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-slate-700 font-medium"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-0.5">Nama Pembantu PPTK (Sistem)</label>
            <input
              :value="pejabatSistemOultra29.namaPembantuPptk"
              type="text"
              readonly
              class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-slate-700 font-medium"
            />
          </div>
        </div>
      </div>
  </div>
</template>
