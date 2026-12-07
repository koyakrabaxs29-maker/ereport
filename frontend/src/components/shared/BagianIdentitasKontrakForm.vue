<script setup lang="ts">
// Developer ID: Oultra29 | Struktur Form Bagian I-V (Pekerjaan, Pengguna Jasa, Penyedia, Konsultan & GPS)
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
  <div class="space-y-5 text-xs">
    <div class="rounded-[4px] border border-slate-200 bg-slate-50/50 p-4 space-y-3">
      <p class="font-extrabold uppercase tracking-wide text-slate-800 text-[11px]">
        I. Data Pekerjaan
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            I.2 Kegiatan
          </label>
          <input
            :value="form.namaKegiatan ?? form.kegiatan ?? ''"
            @input="(e: Event) => { const v = (e.target as HTMLInputElement).value; form.namaKegiatan = v; form.kegiatan = v; }"
            type="text"
            placeholder="Nama Kegiatan sesuai DPA/PPK"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            I.3 Pekerjaan
          </label>
          <input
            v-model="form.namaPaket"
            type="text"
            placeholder="Nama Pekerjaan / Paket"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            I.4 Lokasi Pekerjaan
          </label>
          <input
            v-model="form.lokasiKegiatan"
            type="text"
            placeholder="Lokasi Pekerjaan"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">
              I.5 Nomor Kontrak / Nomor SPK
            </label>
            <input
              v-model="form.nomorSpkKontrak"
              type="text"
              placeholder="00/000/000"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">
              I.6 Tanggal Kontrak / Tanggal SPK
            </label>
            <input
              v-model="form.tanggalSpkKontrak"
              type="text"
              placeholder="00 xx 0000"
              class="w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="rounded-[4px] border border-slate-200 bg-slate-50/50 p-4 space-y-3">
      <p class="font-extrabold uppercase tracking-wide text-slate-800 text-[11px]">
        II. Data Pengguna Jasa
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            II.1 Pejabat Pembuat Komitmen (Otomatis)
          </label>
          <input
            :value="pejabatSistemOultra29.namaPpk"
            type="text"
            readonly
            class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-3 py-2 text-slate-800 font-semibold"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            II.2 NIP Pejabat Pembuat Komitmen
          </label>
          <input
            :value="pejabatSistemOultra29.nipPpk"
            type="text"
            readonly
            class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-slate-700"
          />
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">
            II.3 Pejabat Pelaksana Teknis Kegiatan (Otomatis Data PPK)
          </label>
          <input
            :value="pejabatSistemOultra29.namaPptk"
            type="text"
            readonly
            class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-3 py-2 text-slate-800 font-semibold"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            II.4 NIP Pejabat Pelaksana Teknis Kegiatan
          </label>
          <input
            :value="pejabatSistemOultra29.nipPptk"
            type="text"
            readonly
            class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-slate-700"
          />
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">
            II.5 Pembantu PPTK / Pengawas Lapangan (Otomatis Data PPK)
          </label>
          <input
            :value="pejabatSistemOultra29.namaPembantuPptk"
            type="text"
            readonly
            class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-3 py-2 text-slate-800 font-semibold"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            II.6 NIP Pembantu PPTK / Pengawas Lapangan
          </label>
          <input
            :value="pejabatSistemOultra29.nipPembantuPptk"
            type="text"
            readonly
            class="w-full rounded-[4px] border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-slate-700"
          />
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
        <p class="font-extrabold uppercase tracking-wide text-slate-800 text-[11px]">
          III. Data Penyedia Jasa
        </p>
        <div>
          <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">
            III.1 Penyedia Jasa / Kontraktor (CV/PT sesuai Data PPK)
          </label>
          <input
            v-model="form.namaPenyediaJasa"
            type="text"
            placeholder="CV / PT Penyedia Jasa sesuai Data PPK"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
          />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">
            III.2 Nama Direktur
          </label>
          <input
            v-model="form.namaDirekturPenyedia"
            type="text"
            placeholder="Nama Direktur Penyedia Jasa"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
          />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">
            III.3 Nama Pelaksana Lapangan
          </label>
          <input
            v-model="form.namaPelaksanaTeknis"
            type="text"
            placeholder="Nama Pelaksana Lapangan"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
          />
        </div>
      </div>

      <div class="rounded-[4px] border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
        <p class="font-extrabold uppercase tracking-wide text-slate-800 text-[11px]">
          IV. Data Konsultan Pengawas
        </p>
        <div>
          <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">
            IV.1 Konsultan Pengawas (CV/PT sesuai Data PPK)
          </label>
          <input
            v-model="form.namaKonsultanPengawas"
            type="text"
            placeholder="CV / PT Konsultan Pengawas sesuai Data PPK"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
          />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">
            IV.2 Nama Direktur
          </label>
          <input
            v-model="form.namaDirekturKonsultan"
            type="text"
            placeholder="Nama Direktur Konsultan Pengawas"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
          />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">
            IV.3 Nama Supervisi Engineering
          </label>
          <input
            v-model="form.namaSupervisiEngineering"
            type="text"
            placeholder="Nama Supervisi Engineering"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
          />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-700 mb-0.5">
            IV.4 Nama Inspector
          </label>
          <input
            v-model="form.namaInspector"
            type="text"
            placeholder="Nama Inspector"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-1.5"
          />
        </div>
      </div>
    </div>

    <div class="rounded-[4px] border border-slate-200 bg-slate-50/50 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div class="md:col-span-6">
          <label class="block font-bold text-slate-700 mb-1">
            V.3 Koordinat GPS
          </label>
          <div class="flex gap-2">
            <input
              v-model.number="form.latitude"
              type="number"
              step="any"
              placeholder="Latitude"
              class="w-1/2 rounded-[4px] border border-slate-300 bg-white px-2.5 py-2"
            />
            <input
              v-model.number="form.longitude"
              type="number"
              step="any"
              placeholder="Longitude"
              class="w-1/2 rounded-[4px] border border-slate-300 bg-white px-2.5 py-2"
            />
          </div>
        </div>
        <div class="md:col-span-3">
          <button
            type="button"
            @click="ambilKoordinatGps"
            class="w-full rounded-[4px] border border-sky-300 bg-sky-50 px-3 py-2 font-bold text-sky-900 hover:bg-sky-100 cursor-pointer"
          >
            Ambil Koordinat GPS
          </button>
        </div>
        <div class="md:col-span-3">
          <label class="block font-bold text-slate-700 mb-1">
            Tanggal Laporan
          </label>
          <input
            v-model="form.tanggalLaporan"
            type="date"
            class="w-full rounded-[4px] border border-slate-300 bg-white px-2.5 py-2"
          />
        </div>
      </div>
    </div>
  </div>
</template>