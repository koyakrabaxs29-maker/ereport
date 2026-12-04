<!-- File: frontend/src/components/templates/TemplateMingguanNaker.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  paket: { type: Object, required: true },
  daftarMingguanNaker: { type: Array, default: () => [] },
});

const emit = defineEmits(['kirim-laporan']);

const form = ref({
  periodeKe: 1,
  tanggalLaporan: new Date().toISOString().slice(0, 10),
  pelaksanaLapangan: 1,
  tukangTerampil: 0,
  pekerjaHarian: 0,
  operatorAlat: 0,
  catatanK3: '',
});

const totalNaker = computed(
  () =>
    Number(form.value.pelaksanaLapangan || 0) +
    Number(form.value.tukangTerampil || 0) +
    Number(form.value.pekerjaHarian || 0) +
    Number(form.value.operatorAlat || 0),
);

function submitMingguanNaker() {
  const rincian = `Pelaksana: ${form.value.pelaksanaLapangan}, Tukang: ${form.value.tukangTerampil}, Pekerja: ${form.value.pekerjaHarian}, Operator: ${form.value.operatorAlat}`;
  emit('kirim-laporan', {
    developerId: 'Oultra29',
    paketId: props.paket.id,
    jenisLaporan: 'MINGGUAN_NAKER',
    periodeKe: Number(form.value.periodeKe),
    tanggalLaporan: form.value.tanggalLaporan,
    jumlahTenagaKerja: totalNaker.value,
    uraianPekerjaan: rincian,
    kendalaLapangan: form.value.catatanK3.trim() || null,
  });
}
</script>

<template>
  <section class="o29-card">
    <header class="o29-card-head">
      <div>
        <span class="o29-badge">Template 4 • Sumber Daya Manusia</span>
        <h3>Laporan Mingguan Tenaga Kerja (Naker)</h3>
      </div>
      <div class="o29-metric">
        <small>Total Naker</small>
        <strong>{{ totalNaker }} Orang</strong>
      </div>
    </header>

    <form class="o29-stack-form" @submit.prevent="submitMingguanNaker">
      <div class="o29-grid-form">
        <label>
          <span>Minggu Ke-</span>
          <input v-model.number="form.periodeKe" type="number" min="1" required />
        </label>
        <label>
          <span>Tanggal Rekap</span>
          <input v-model="form.tanggalLaporan" type="date" required />
        </label>
        <label>
          <span>Pelaksana / Mandor</span>
          <input v-model.number="form.pelaksanaLapangan" type="number" min="0" required />
        </label>
        <label>
          <span>Tukang Terampil</span>
          <input v-model.number="form.tukangTerampil" type="number" min="0" required />
        </label>
        <label>
          <span>Pekerja Harian</span>
          <input v-model.number="form.pekerjaHarian" type="number" min="0" required />
        </label>
        <label>
          <span>Operator Alat</span>
          <input v-model.number="form.operatorAlat" type="number" min="0" required />
        </label>
      </div>

      <label>
        <span>Catatan Kehadiran & Keselamatan Kerja (K3)</span>
        <input v-model="form.catatanK3" type="text" placeholder="Kepatuhan APD dan ketersediaan tenaga kerja lokal" />
      </label>

      <button type="submit" class="o29-btn-primary">Simpan Laporan Mingguan Naker</button>
    </form>

    <div class="o29-list-mobile-safe">
      <article v-for="item in daftarMingguanNaker" :key="item.id" class="o29-row-item">
        <div>
          <strong>Minggu ke-{{ item.periodeKe }} ({{ item.tanggalLaporan }})</strong>
          <p>{{ item.uraianPekerjaan }}</p>
        </div>
        <div class="o29-row-right">
          <span>{{ item.jumlahTenagaKerja }} Orang</span>
        </div>
      </article>
    </div>
  </section>
</template>