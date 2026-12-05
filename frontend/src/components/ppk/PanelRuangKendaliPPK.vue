<!-- File: frontend/src/components/PanelRuangKendaliPPK.vue -->
<!-- Developer ID: Oultra29 | Modul Ruang Kendali Kontrak & Pengesahan Akhir PPK -->
<script setup lang="ts">
import {
  DEVELOPER_ID_OULTRA29,
  useModulPpk,
} from "../../composables/useModulPpk";
import PpkRingkasanKontrakSection from "../ppk/PpkRingkasanKontrakSection.vue";
import PpkFinalApprovalSection from "../ppk/PpkFinalApprovalSection.vue";

const emit = defineEmits<{
  (e: "updated"): void;
}>();

const {
  authStore,
  laporanStore,
  submitting,
  deletingPengawasId,
  pesanSukses,
  pesanError,
  daftarPaketPpk,
  totalNilaiKontrakPpk,
  daftarPengawasBidang,
  daftarPengawasAktif,
  formKendaliPpk,
  laporanMenungguApprovalPpk,
  laporanDisahkanPpk,
  catatanPpkMap,
  simpanPerubahanPekerjaanDanPengawas,
  hapusAkunPembantuPptk,
  nonaktifkanAkunPembantuPptk,
  prosesApprovalAkhirPpk,
  cekPrasyaratAccPptkUntukPpk,
  formatRupiah,
} = useModulPpk(() => emit("updated"));
</script>

<template>
  <section
    v-if="authStore.isAuthenticated.value"
    class="w-full box-border bg-white border-y border-slate-200 px-8 py-6 space-y-6"
  >
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
      <div>
        <span class="text-xs font-mono uppercase tracking-wider text-sky-900 font-bold">
          Modul Pejabat Pembuat Komitmen (PPK) • Bidang {{ authStore.bidangAktif.value }}
        </span>
        <h2 class="text-lg font-extrabold text-slate-900 mt-0.5">
          Ruang Kendali Kontrak, Pembantu PPTK &amp; Pengesahan Akhir Laporan
        </h2>
      </div>
      <span class="rounded-[4px] px-3 py-1 text-xs font-bold bg-slate-900 text-amber-300">
        PPK Aktif: {{ authStore.state.user?.namaLengkap || "PPK" }}
      </span>
    </div>

    <div
      v-if="pesanSukses"
      class="rounded-[4px] border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
    >
      {{ pesanSukses }}
    </div>
    <div
      v-if="pesanError"
      class="rounded-[4px] border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900"
    >
      {{ pesanError }}
    </div>

    <PpkRingkasanKontrakSection
      :daftar-paket-ppk="daftarPaketPpk"
      :total-nilai-kontrak-ppk="totalNilaiKontrakPpk"
      :jumlah-menunggu-approval="laporanMenungguApprovalPpk.length"
      :jumlah-disahkan="laporanDisahkanPpk.length"
      :form-kendali-ppk="formKendaliPpk"
      :daftar-pengawas-aktif="daftarPengawasAktif"
      :daftar-pengawas-bidang="daftarPengawasBidang"
      :submitting="submitting"
      :deleting-pengawas-id="deletingPengawasId"
      :format-rupiah="formatRupiah"
      @submit-kendali="simpanPerubahanPekerjaanDanPengawas"
      @hapus-pengawas="hapusAkunPembantuPptk"
      @toggle-status-pengawas="nonaktifkanAkunPembantuPptk"
    />

    <PpkFinalApprovalSection
      :laporan-menunggu-approval-ppk="laporanMenungguApprovalPpk"
      :catatan-ppk-map="catatanPpkMap"
      :verifying-id="laporanStore.state.verifyingId"
      :cek-prasyarat-ppk="cekPrasyaratAccPptkUntukPpk"
      @update:catatan="(id: string, val: string) => (catatanPpkMap[id] = val)"
      @proses-approval="prosesApprovalAkhirPpk"
    />
  </section>
</template>



