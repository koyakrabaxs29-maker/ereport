<!-- File: frontend/src/components/PanelVerifikasiPPTK.vue -->
<!-- Developer ID: Oultra29 | Panel Verifikasi Berjenjang PPTK / PPK e-Report DPUPR Kabupaten Karimun -->
<script setup lang="ts">
import {
  DEVELOPER_ID_OULTRA29,
  useVerifikasiPptkOultra29,
  type ItemDokumentasiLaporan,
  type ItemLaporanVerifikasi,
  type VerifikasiPropsOultra29,
} from "../../composables/useVerifikasiPptkOultra29";
import VerifikasiHeaderFilterSection from "../verifikasi/VerifikasiHeaderFilterSection.vue";
import VerifikasiKartuLaporanItem from "../verifikasi/VerifikasiKartuLaporanItem.vue";
import VerifikasiPreviewFotoModal from "../verifikasi/VerifikasiPreviewFotoModal.vue";

export type { ItemDokumentasiLaporan, ItemLaporanVerifikasi };

const props = withDefaults(defineProps<VerifikasiPropsOultra29>(), {
  daftarLaporan: () => [],
  kodeBidangAktif: "SDA",
  peranVerifikator: "PPTK",
  namaVerifikator: "Pejabat Pelaksana Teknis Kegiatan",
  apiBaseUrl: "http://127.0.0.1:4000",
  loading: false,
  verifyingId: "",
  errorMessage: "",
  successMessage: "",
});

const emit = defineEmits<{
  (
    e: "verifikasi",
    payload: {
      laporanId: string;
      kodeBidang: string;
      statusVerifikasi: "DISETUJUI" | "REVISI";
      catatanVerifikator: string;
    },
  ): void;
  (e: "refresh"): void;
}>();

const {
  filterStatus,
  catatanPerLaporan,
  fotoPreviewUrl,
  fotoPreviewJudul,
  bisaMemverifikasi,
  labelTombolSetuju,
  targetPejabatSetelahKonsultan,
  laporanTersaring,
  formatTanggal,
  resolveUrlFoto,
  badgeStatusClass,
  labelStatusVerifikasi,
  kirimAksiVerifikasi,
  bukaPreviewFoto,
  tutupPreviewFoto,
} = useVerifikasiPptkOultra29(props, (payload) => emit("verifikasi", payload));
</script>

<template>
  <section
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="rounded-none border-x-0 border border-slate-200 bg-white shadow-sm overflow-hidden"
  >
    <VerifikasiHeaderFilterSection
      :kode-bidang-aktif="kodeBidangAktif"
      :nama-verifikator="namaVerifikator"
      :peran-verifikator="peranVerifikator"
      :loading="loading"
      :daftar-laporan="daftarLaporan"
      :filter-status="filterStatus"
      @refresh="emit('refresh')"
      @ubah-filter="(s: any) => (filterStatus = s)"
    />

    <div
      v-if="successMessage"
      class="border-b border-emerald-200 bg-emerald-50 px-6 py-3 text-xs font-medium text-emerald-800"
    >
      {{ successMessage }}
    </div>
    <div
      v-if="errorMessage"
      class="border-b border-rose-200 bg-rose-50 px-6 py-3 text-xs font-medium text-rose-800"
    >
      {{ errorMessage }}
    </div>

    <div class="p-6">
      <div v-if="loading" class="py-10 text-center text-sm text-slate-500">
        Memuat daftar laporan dan bukti dokumentasi dari server e-Report...
      </div>

      <div
        v-else-if="laporanTersaring.length === 0"
        class="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center"
      >
        <p class="text-sm font-semibold text-slate-700">
          Belum ada laporan pada kategori filter ini.
        </p>
        <p class="mt-1 text-xs text-slate-500">
          Laporan yang dikirim melalui FormLaporanDPUPR akan otomatis muncul di
          daftar verifikasi ini.
        </p>
      </div>

      <div v-else class="space-y-5">
        <VerifikasiKartuLaporanItem
          v-for="lap in laporanTersaring"
          :key="lap.id"
          :lap="lap"
          :catatan="catatanPerLaporan[lap.id] || ''"
          :bisa-memverifikasi="bisaMemverifikasi"
          :peran-verifikator="peranVerifikator"
          :verifying-id="verifyingId"
          :label-tombol-setuju="labelTombolSetuju"
            :target-pejabat-setelah-konsultan="targetPejabatSetelahKonsultan"
          :format-tanggal="formatTanggal"
          :resolve-url-foto="resolveUrlFoto"
          :badge-status-class="badgeStatusClass"
          :label-status-verifikasi="labelStatusVerifikasi"
          @update:catatan="(val: string) => (catatanPerLaporan[lap.id] = val)"
          @buka-foto="bukaPreviewFoto"
          @aksi="kirimAksiVerifikasi"
        />
      </div>
    </div>

    <VerifikasiPreviewFotoModal
      :foto-preview-url="fotoPreviewUrl"
      :foto-preview-judul="fotoPreviewJudul"
      @tutup="tutupPreviewFoto"
    />
  </section>
</template>



