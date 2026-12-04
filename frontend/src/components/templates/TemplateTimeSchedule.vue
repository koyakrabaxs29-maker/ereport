<!-- File: frontend/src/components/templates/TemplateTimeSchedule.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  paket: { type: Object, required: true },
  daftarMinggu: { type: Array, default: () => [] },
  bisaEdit: { type: Boolean, default: false },
});

const emit = defineEmits(['simpan-schedule']);

const form = ref({
  mingguKe: 1,
  periodeLabel: '',
  bobotRencanaPersen: 0,
});

const totalBobotRencana = computed(() =>
  props.daftarMinggu.reduce((acc, item) => acc + Number(item.bobotRencanaPersen || 0), 0),
);

function kirimSchedule() {
  if (!props.bisaEdit) return;
  const kumulatif = Number((totalBobotRencana.value + Number(form.value.bobotRencanaPersen)).toFixed(2));
  emit('simpan-schedule', {
    developerId: 'Oultra29',
    paketId: props.paket.id,
    mingguKe: Number(form.value.mingguKe),
    periodeLabel: form.value.periodeLabel.trim(),
    bobotRencanaPersen: Number(form.value.bobotRencanaPersen),
    bobotKumulatifPersen: kumulatif,
  });
  form.value.periodeLabel = '';
  form.value.bobotRencanaPersen = 0;
}
</script>

<template>
  <section class="o29-card">
    <header class="o29-card-head">
      <div>
        <span class="o29-badge">Template 1 • Perencanaan</span>
        <h3>Time Schedule Pekerjaan</h3>
      </div>
      <div class="o29-metric">
        <small>Total Bobot Rencana</small>
        <strong>{{ totalBobotRencana.toFixed(2) }}%</strong>
      </div>
    </header>

    <form v-if="bisaEdit" class="o29-grid-form" @submit.prevent="kirimSchedule">
      <label>
        <span>Minggu Ke-</span>
        <input v-model.number="form.mingguKe" type="number" min="1" required />
      </label>
      <label>
        <span>Label Periode</span>
        <input v-model="form.periodeLabel" type="text" placeholder="Contoh: Minggu 1 (1–7 Des)" required />
      </label>
      <label>
        <span>Bobot Rencana (%)</span>
        <input v-model.number="form.bobotRencanaPersen" type="number" step="0.01" min="0" max="100" required />
      </label>
      <button type="submit" class="o29-btn-primary">Simpan & Sinkron ke SIPeKaK</button>
    </form>

    <div class="o29-list-mobile-safe">
      <article v-for="item in daftarMinggu" :key="item.id || item.mingguKe" class="o29-row-item">
        <div>
          <strong>Minggu ke-{{ item.mingguKe }}</strong>
          <p>{{ item.periodeLabel }}</p>
        </div>
        <div class="o29-row-right">
          <span>Rencana: {{ Number(item.bobotRencanaPersen).toFixed(2) }}%</span>
          <small>Kumulatif: {{ Number(item.bobotKumulatifPersen).toFixed(2) }}%</small>
          <code v-if="item.publicChainId" class="o29-chain">{{ item.publicChainId }}</code>
        </div>
      </article>
    </div>
  </section>
</template>