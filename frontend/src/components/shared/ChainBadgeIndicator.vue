<!-- File: frontend/src/components/ChainBadgeIndicator.vue -->
<!-- Developer ID: Oultra29 | Indikator Integritas Chain ID & SHA-256 e-Report DPUPR Kabupaten Karimun -->
<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  chainId?: string;
  chainHash?: string;
  label?: string;
}

const props = withDefaults(defineProps<Props>(), {
  chainId: 'VERIFIED-CHAIN',
  chainHash: '',
  label: 'Terverifikasi Rantai',
});

const shortHash = computed(() => {
  const raw = String(props.chainHash || '').trim();
  if (!raw) return '';
  return raw.length > 14 ? `${raw.slice(0, 8)}...${raw.slice(-6)}` : raw;
});
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-md border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-950 shadow-2xs"
    :title="chainHash ? `Chain ID: ${chainId} | SHA-256: ${chainHash}` : `Chain ID: ${chainId}`"
  >
    <span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
    <span>{{ chainId }}</span>
    <span v-if="shortHash" class="text-[10px] font-normal text-slate-600">
      ({{ shortHash }})
    </span>
  </span>
</template>