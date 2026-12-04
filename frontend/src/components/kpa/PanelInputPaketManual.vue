<!-- File: frontend/src/components/PanelInputPaketManual.vue -->
<!-- Developer ID: Oultra29 | Komponen Induk Input Pekerjaan & Penugasan Berjenjang -->
<script setup lang="ts">
import {
  DEVELOPER_ID_OULTRA29,
  useInputPaketOultra29,
} from "../../composables/useInputPaketOultra29";
import FormInputPekerjaanKpaSection from "../paket/FormInputPekerjaanKpaSection.vue";
import FormPenugasanPengawasSection from "../paket/FormPenugasanPengawasSection.vue";
import TabelDaftarPaketSection from "../paket/TabelDaftarPaketSection.vue";

const emit = defineEmits<{
  (e: "paket-updated"): void;
}>();

const {
  authStore,
  paketStore,
  submitting,
  pesanSukses,
  pesanError,
  formKpa,
  formPenugasanLapangan,
  isKpa,
  isPpkAtauPptk,
  daftarPpkBidang,
  daftarPptkBidang,
  daftarPengawasBidang,
  daftarPaketTanggungJawab,
  simpanPekerjaanKpa,
  tetapkanPengawasLapangan,
} = useInputPaketOultra29(() => emit("paket-updated"));
</script>

<template>
  <section
    v-if="authStore.isAuthenticated.value"
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="w-full box-border bg-white border-y border-slate-200 px-8 py-6 space-y-6"
  >
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4"
    >
      <div>
        <h2 class="text-lg font-extrabold text-slate-900 mt-0.5">
          {{
            isKpa
              ? "Input Judul Pekerjaan & Penunjukan PPK / PPTK (Kepala Bidang)"
              : "Penunjukan Pembantu PPTK / Pengawas Lapangan & Pemantauan Paket"
          }}
        </h2>
      </div>
      <span
        class="rounded-[4px] px-3 py-1 text-xs font-bold bg-slate-900 text-amber-300"
      >
        Peran Aktif: {{ authStore.peranAktif.value }}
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

    <FormInputPekerjaanKpaSection
      v-if="isKpa"
      :form-kpa="formKpa"
      :bidang-aktif="authStore.bidangAktif.value"
      :daftar-ppk-bidang="daftarPpkBidang"
      :daftar-pptk-bidang="daftarPptkBidang"
      :submitting="submitting"
      @submit="simpanPekerjaanKpa"
    />

    <FormPenugasanPengawasSection
      v-if="isPpkAtauPptk"
      :form-penugasan-lapangan="formPenugasanLapangan"
      :peran-aktif="authStore.peranAktif.value"
      :daftar-paket-tanggung-jawab="daftarPaketTanggungJawab"
      :daftar-pengawas-bidang="daftarPengawasBidang"
      :submitting="submitting"
      @submit="tetapkanPengawasLapangan"
    />

    <TabelDaftarPaketSection :daftar-paket="paketStore.state.daftarPaket" />
  </section>
</template>


