<!-- File: frontend/src/components/templates/TemplateDokumentasiPekerjaan.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { ref } from 'vue';

const props = defineProps({
  paket: { type: Object, required: true },
  daftarDokumentasi: { type: Array, default: () => [] },
});

const emit = defineEmits(['unggah-dokumentasi']);

const form = ref({
  judulDokumentasi: '',
  keteranganFoto: '',
  koordinatLokasi: '',
  fileDipilih: null,
});

function pilihFile(event) {
  const file = event.target?.files?.[0] || null;
  form.value.fileDipilih = file;
}

function ambilKoordinatGps() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition((pos) => {
    form.value.koordinatLokasi = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
  });
}

function submitDokumentasi() {
  if (!form.value.fileDipilih) return;
  const formData = new FormData();
  formData.append('developerId', 'Oultra29');
  formData.append('paketId', props.paket.id);
  formData.append('judulDokumentasi', form.value.judulDokumentasi.trim());
  formData.append('keteranganFoto', form.value.keteranganFoto.trim());
  formData.append('koordinatLokasi', form.value.koordinatLokasi.trim());
  formData.append('berkas', form.value.fileDipilih);

  emit('unggah-dokumentasi', formData);
  form.value.judulDokumentasi = '';
  form.value.keteranganFoto = '';
  form.value.fileDipilih = null;
}
</script>

<template>
  <section class="o29-card">
    <header class="o29-card-head">
      <div>
        <span class="o29-badge">Bukti Visual Lapangan</span>
        <h3>Dokumentasi Pekerjaan (0% – 100%)</h3>
      </div>
    </header>

    <form class="o29-stack-form" @submit.prevent="submitDokumentasi">
      <div class="o29-grid-form">
        <label>
          <span>Judul Dokumentasi</span>
          <input v-model="form.judulDokumentasi" type="text" placeholder="Contoh: Progres 25% Pekerjaan Struktur" required />
        </label>
        <label>
          <span>Koordinat Lokasi (GPS)</span>
          <div class="o29-inline-input">
            <input v-model="form.koordinatLokasi" type="text" placeholder="0.992145, 103.431209" />
            <button type="button" class="o29-btn-soft" @click="ambilKoordinatGps">GPS</button>
          </div>
        </label>
      </div>

      <label>
        <span>Unggah Foto Lapangan (JPG/PNG/WebP)</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" required @change="pilihFile" />
      </label>

      <label>
        <span>Keterangan Teknis Foto</span>
        <textarea v-model="form.keteranganFoto" rows="2" placeholder="Jelaskan titik STA/segmen pekerjaan pada foto..." />
      </label>

      <button type="submit" class="o29-btn-primary">Unggah Dokumentasi Terenkripsi</button>
    </form>

    <div class="o29-doc-grid">
      <article v-for="doc in daftarDokumentasi" :key="doc.id" class="o29-doc-card">
        <img :src="doc.previewUrl" :alt="doc.judulDokumentasi" loading="lazy" />
        <div class="o29-doc-body">
          <strong>{{ doc.judulDokumentasi }}</strong>
          <p>{{ doc.keteranganFoto }}</p>
          <small v-if="doc.koordinatLokasi">GPS: {{ doc.koordinatLokasi }}</small>
          <code v-if="doc.publicChainId" class="o29-chain">{{ doc.publicChainId }}</code>
        </div>
      </article>
    </div>
  </section>
</template>