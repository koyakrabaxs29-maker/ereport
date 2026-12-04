<!-- File: frontend/src/components/PanelManajemenAkun.vue -->
<!-- Developer ID: Oultra29 | Komponen Induk Manajemen Akun & Isolasi Bidang -->
<script setup lang="ts">
import {
  DEVELOPER_ID_OULTRA29,
  useManajemenAkunOultra29,
} from "../../composables/useManajemenAkunOultra29";
import FormRegistrasiAkunSection from "../akun/FormRegistrasiAkunSection.vue";
import TabelDaftarAkunSection from "../akun/TabelDaftarAkunSection.vue";
import ModalKelolaAkunPopup from "../akun/ModalKelolaAkunPopup.vue";

const {
  authStore,
  loading,
  submitting,
  pesanSukses,
  pesanError,
  pesanErrorPopup,
  daftarPengguna,
  popupAkunTerpilih,
  modePopup,
  form,
  formEdit,
  bolehKelolaAkun,
  opsiPeranTersedia,
  bukaPopupMenuAkun,
  tutupPopupMenu,
  masukModeEdit,
  daftarkanAkunBaru,
  simpanPerubahanAkun,
  hapusAkunTerpilih,
} = useManajemenAkunOultra29();
</script>

<template>
  <section
    v-if="bolehKelolaAkun"
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="w-full box-border bg-white border-y border-slate-200 px-8 py-6 space-y-6"
  >
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4"
    >
      <div>
        <h2 class="text-lg font-extrabold text-slate-900 mt-0.5">
          Registrasi Akun ({{
            authStore.isPA.value
              ? "Penunjukan KPA Lintas Bidang"
              : `Bidang ${authStore.bidangAktif.value}`
          }})
        </h2>
      </div>
      <span
        class="rounded-[4px] px-3 py-1 text-xs font-bold bg-slate-900 text-amber-300"
      >
        Login sebagai: {{ authStore.peranAktif.value }}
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

    <FormRegistrasiAkunSection
      :form="form"
      :opsi-peran-tersedia="opsiPeranTersedia"
      :is-p-a="authStore.isPA.value"
      :submitting="submitting"
      @submit="daftarkanAkunBaru"
    />

    <TabelDaftarAkunSection
      :loading="loading"
      :daftar-pengguna="daftarPengguna"
      @klik-akun="bukaPopupMenuAkun"
    />

    <ModalKelolaAkunPopup
      :popup-akun-terpilih="popupAkunTerpilih"
      :mode-popup="modePopup"
      :form-edit="formEdit"
      :is-p-a="authStore.isPA.value"
      :submitting="submitting"
      :pesan-error-popup="pesanErrorPopup"
      @tutup="tutupPopupMenu"
      @masuk-edit="masukModeEdit"
      @ubah-mode="(m: any) => (modePopup = m)"
      @simpan-edit="simpanPerubahanAkun"
      @konfirmasi-hapus="hapusAkunTerpilih"
    />
  </section>
</template>



