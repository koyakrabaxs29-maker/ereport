<!-- File: frontend/src/layouts/MobileNavBar.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { computed } from 'vue';

const props = defineProps({
  peranKode: {
    type: String,
    required: true,
  },
  tabAktif: {
    type: String,
    default: 'RINGKASAN', // 'RINGKASAN' | 'PAKET' | 'LAPORAN' | 'DOKUMENTASI'
  },
});

const emit = defineEmits(['pilih-tab']);

const menuBawah = computed(() => {
  const dasar = [
    { id: 'RINGKASAN', label: 'Pantau' },
    { id: 'PAKET', label: 'Paket' },
  ];

  if (props.peranKode === 'PENGAWAS_LAPANGAN' || props.peranKode === 'PPTK') {
    return [
      ...dasar,
      { id: 'LAPORAN', label: 'Lapor' },
      { id: 'DOKUMENTASI', label: 'Foto' },
    ];
  }

  return [
    ...dasar,
    { id: 'LAPORAN', label: 'Progres' },
    { id: 'DOKUMENTASI', label: 'Bukti' },
  ];
});
</script>

<template>
  <nav
    class="o29-mobile-nav"
    aria-label="Navigasi utama layar ponsel"
    data-developer-id="Oultra29"
  >
    <button
      v-for="item in menuBawah"
      :key="item.id"
      type="button"
      class="o29-nav-item"
      :class="{ 'is-active': tabAktif === item.id }"
      @click="emit('pilih-tab', item.id)"
    >
      <span>{{ item.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.o29-mobile-nav {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.35rem;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 25;
  background: #ffffff;
  border-top: 1px solid #dce6e3;
  padding: 0.35rem 0.5rem calc(0.35rem + env(safe-area-inset-bottom, 0px));
}

.o29-nav-item {
  min-height: 44px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #475569;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.o29-nav-item.is-active {
  background: #e6f2f0;
  color: #236864;
}

/* Sembunyikan bottom bar pada layar desktop lebar */
@media (min-width: 900px) {
  .o29-mobile-nav {
    display: none;
  }
}
</style>