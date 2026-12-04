<!-- File: frontend/src/components/templates/TemplateLaporanBulanan.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { ref } from 'vue';

const props = defineProps({
  paket: { type: Object, required: true },
  daftarBulanan: { type: Array, default: () => [] },
});

const emit = defineEmits(['kirim-laporan']);

const form = ref({
  periodeKe: 1,
  tanggalLaporan: new Date().toISOString().slice(0, 10),
  realisasiBobotPersen: 0,
  deviasiBobotPersen: 0,
  jumlahTenagaKerja: 0,
  uraianPekerjaan: '',
  kendalaLapangan: '',
  rencanaTindakLanjut: '',
});

function submitBulanan() {
  emit('kirim-laporan', {
    developerId: 'Oultra29',
    paketId: props.paket.id,
    jenisLaporan: 'BULANAN',
    ...form.value,
  });
}
</script>

<template>
  <section class="o29-card">
    <header class="o29-card-head">
      <div>
        <span class="o29-badge">Template 5 • Konsolidasi Pimpinan</span>
        <h3>Laporan Bulanan Pekerjaan</h3>
      </div>
    </header>

    <form class="o29-stack-form" @submit.prevent="submitBulanan">
      <div class="o29-grid-form">
        <label>
          <span>Bulan Ke-</span>
          <input v-model.number="form.periodeKe" type="number" min="1" max="12" required />
        </label>
        <label>
          <span>Tanggal Rekap Bulanan</span>
          <input v-model="form.tanggalLaporan" type="date" required />
        </label>
        <label>
          <span>Realisasi Kumulatif (%)</span>
          <input v-model.number="form.realisasiBobotPersen" type="number" step="0.01" min="0" max="100" required />
        </label>
        <label>
          <span>Deviasi Akhir Bulan (%)</span>
          <input v-model.number="form.deviasiBobotPersen" type="number" step="0.01" required />
        </label>
      </div>

      <label>
        <span>Evaluasi Pelaksanaan Bulanan</span>
        <textarea v-model="form.uraianPekerjaan" rows="3" placeholder="Ringkasan pencapaian fisik dan administrasi bulan berjalan..." required />
      </label>

      <label>
        <span>Hambatan Utama & Rekomendasi ke PPK / KPA</span>
        <textarea v-model="form.kendalaLapangan" rows="2" />
      </label>

      <label>
        <span>Target Percepatan Bulan Berikutnya</span>
        <input v-model="form.rencanaTindakLanjut" type="text" required />
      </label>

      <button type="submit" class="o29-btn-primary">Terbitkan Laporan Bulanan ke SIPeKaK</button>
    </form>

    <div class="o29-list-mobile-safe">
      <article v-for="item in daftarBulanan" :key="item.id" class="o29-row-item">
        <div>
          <strong>Bulan ke-{{ item.periodeKe }} • {{ item.tanggalLaporan }}</strong>
          <p>{{ item.uraianPekerjaan }}</p>
        </div>
        <div class="o29-row-right">
          <span>Capaian: {{ item.realisasiBobotPersen }}%</span>
          <small>Deviasi: {{ item.deviasiBobotPersen }}%</small>
        </div>
      </article>
    </div>
  </section>
</template>