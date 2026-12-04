<!-- File: frontend/src/components/templates/TemplateMingguanBobot.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  paket: { type: Object, required: true },
  daftarMingguanBobot: { type: Array, default: () => [] },
});

const emit = defineEmits(['kirim-laporan']);

const form = ref({
  periodeKe: 1,
  tanggalLaporan: new Date().toISOString().slice(0, 10),
  bobotRencanaKumulatif: 0,
  realisasiBobotPersen: 0,
  uraianPekerjaan: '',
  kendalaLapangan: '',
});

const deviasiOtomatis = computed(() =>
  Number((Number(form.value.realisasiBobotPersen) - Number(form.value.bobotRencanaKumulatif)).toFixed(2)),
);

function submitMingguanBobot() {
  emit('kirim-laporan', {
    developerId: 'Oultra29',
    paketId: props.paket.id,
    jenisLaporan: 'MINGGUAN_BOBOT',
    periodeKe: Number(form.value.periodeKe),
    tanggalLaporan: form.value.tanggalLaporan,
    realisasiBobotPersen: Number(form.value.realisasiBobotPersen),
    deviasiBobotPersen: deviasiOtomatis.value,
    uraianPekerjaan: form.value.uraianPekerjaan.trim(),
    kendalaLapangan: form.value.kendalaLapangan.trim() || null,
  });
}
</script>

<template>
  <section class="o29-card">
    <header class="o29-card-head">
      <div>
        <span class="o29-badge">Template 3 • Evaluasi Bobot</span>
        <h3>Laporan Mingguan Bobot</h3>
      </div>
      <div class="o29-metric">
        <small>Deviasi Terhitung</small>
        <strong :class="deviasiOtomatis < 0 ? 'o29-text-alert' : 'o29-text-ok'">
          {{ deviasiOtomatis >= 0 ? `+${deviasiOtomatis}%` : `${deviasiOtomatis}%` }}
        </strong>
      </div>
    </header>

    <form class="o29-stack-form" @submit.prevent="submitMingguanBobot">
      <div class="o29-grid-form">
        <label>
          <span>Minggu Ke-</span>
          <input v-model.number="form.periodeKe" type="number" min="1" required />
        </label>
        <label>
          <span>Tanggal Tutup Buku</span>
          <input v-model="form.tanggalLaporan" type="date" required />
        </label>
        <label>
          <span>Rencana Kumulatif (%)</span>
          <input v-model.number="form.bobotRencanaKumulatif" type="number" step="0.01" min="0" max="100" required />
        </label>
        <label>
          <span>Realisasi Kumulatif (%)</span>
          <input v-model.number="form.realisasiBobotPersen" type="number" step="0.01" min="0" max="100" required />
        </label>
      </div>

      <label>
        <span>Ringkasan Capaian Mingguan</span>
        <textarea v-model="form.uraianPekerjaan" rows="2" required />
      </label>

      <label>
        <span>Catatan Deviasi / Kendala</span>
        <input v-model="form.kendalaLapangan" type="text" placeholder="Wajib diisi bila deviasi minus" />
      </label>

      <button type="submit" class="o29-btn-primary">Simpan Laporan Mingguan Bobot</button>
    </form>

    <div class="o29-list-mobile-safe">
      <article v-for="item in daftarMingguanBobot" :key="item.id" class="o29-row-item">
        <div>
          <strong>Minggu ke-{{ item.periodeKe }} ({{ item.tanggalLaporan }})</strong>
          <p>{{ item.uraianPekerjaan }}</p>
        </div>
        <div class="o29-row-right">
          <span>Realisasi: {{ item.realisasiBobotPersen }}%</span>
          <small>Deviasi: {{ item.deviasiBobotPersen }}%</small>
        </div>
      </article>
    </div>
  </section>
</template>