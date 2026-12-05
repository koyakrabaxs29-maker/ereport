<!-- File: frontend/src/components/templates/TemplateLaporanHarian.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import {
  DEVELOPER_ID_OULTRA29,
  useTemplateLaporanHarianOultra29,
} from '../../composables/useTemplateLaporanHarianOultra29';
import LaporanHarianFormOultra29 from './LaporanHarianFormOultra29.vue';
import LaporanHarianPreviewOultra29 from './LaporanHarianPreviewOultra29.vue';

const props = defineProps({
  paket: { type: Object, required: true },
  riwayatHarian: { type: Array, default: () => [] },
  bisaInput: { type: Boolean, default: true },
  namaPembantuPptk: { type: String, default: '' },
  nipPembantuPptk: { type: String, default: '' },
});

const emit = defineEmits(['kirim-laporan']);

const {
  modeTampilan,
  form,
  totalTenagaKerja,
  barisUraianPekerjaan,
  tambahBarisBahan,
  cetakDokumenHarian,
  submitHarian,
} = useTemplateLaporanHarianOultra29(props, emit);
</script>

<template>
  <section :data-dev-id="DEVELOPER_ID_OULTRA29" class="lh-wrap">
    <div class="lh-toolbar print:hidden">
      <div class="lh-toolbar-title">
        <span class="lh-badge">LAPORAN HARIAN</span>
        <strong>{{ paket.namaPaket }}</strong>
      </div>
      <div class="lh-toolbar-actions">
        <button
          type="button"
          class="lh-btn"
          :class="{ 'lh-btn--active': modeTampilan === 'FORM' }"
          @click="modeTampilan = 'FORM'"
        >
          Form Isian
        </button>
        <button
          type="button"
          class="lh-btn"
          :class="{ 'lh-btn--active': modeTampilan === 'PRATINJAU' }"
          @click="modeTampilan = 'PRATINJAU'"
        >
          Pratinjau Format Cetak
        </button>
        <button type="button" class="lh-btn lh-btn--outline" @click="cetakDokumenHarian">
          Cetak / Simpan PDF
        </button>
      </div>
    </div>

    <!-- Mode Form Isian Pembantu PPTK -->
    <LaporanHarianFormOultra29
      v-if="bisaInput && modeTampilan === 'FORM'"
      :form="form"
      :total-tenaga-kerja="totalTenagaKerja"
      @tambah-bahan="tambahBarisBahan"
      @submit="submitHarian"
    />

    <!-- Mode Pratinjau & Cetak Resmi Sesuai Format Laporan Harian -->
    <LaporanHarianPreviewOultra29
      v-else
      :form="form"
      :baris-uraian-pekerjaan="barisUraianPekerjaan"
    />

    <div v-if="riwayatHarian.length > 0" class="lh-riwayat print:hidden">
      <h4>Riwayat Laporan Harian Tersimpan ({{ riwayatHarian.length }})</h4>
      <div v-for="lap in riwayatHarian" :key="lap.id" class="lh-riwayat-item">
        <strong>{{ lap.tanggalLaporan }}</strong> &bull; <span>{{ lap.statusVerifikasi || 'TERKIRIM' }}</span>
        <p>{{ lap.uraianPekerjaan }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lh-wrap {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  font-family: Arial, Helvetica, sans-serif;
  color: #111827;
}
.lh-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}
.lh-badge {
  display: inline-block;
  background: #1e3a8a;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  margin-right: 0.5rem;
}
.lh-toolbar-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.lh-btn {
  padding: 0.45rem 0.85rem;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.lh-btn--active {
  background: #1d4ed8;
  border-color: #1d4ed8;
  color: #ffffff;
}
.lh-btn--outline {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1e3a8a;
}
.lh-riwayat {
  border-top: 1px dashed #94a3b8;
  padding-top: 0.75rem;
  font-size: 12px;
}
.lh-riwayat-item {
  padding: 0.4rem 0;
  border-bottom: 1px solid #e2e8f0;
}
</style>