<!-- File: frontend/src/components/verifikasi/VerifikasiPreviewFotoModal.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { DEVELOPER_ID_OULTRA29 } from "../../composables/useVerifikasiPptkOultra29";

defineProps<{
  fotoPreviewUrl: string;
  fotoPreviewJudul: string;
}>();

const emit = defineEmits<{
  (e: "tutup"): void;
}>();
</script>

<template>
  <div
    v-if="fotoPreviewUrl"
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
    @click.self="emit('tutup')"
  >
    <div
      class="w-full max-w-4xl overflow-hidden rounded-[4px] border border-white/30 bg-white shadow-2xl"
    >
      <div
        class="flex items-center justify-between border-b border-slate-200 px-4 py-3"
      >
        <h4 class="text-sm font-bold text-slate-900">
          {{ fotoPreviewJudul }}
        </h4>
        <button
          type="button"
          class="rounded-[4px] bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
          @click="emit('tutup')"
        >
          Tutup
        </button>
      </div>
      <div class="bg-slate-900 p-2">
        <img
          :src="fotoPreviewUrl"
          :alt="fotoPreviewJudul"
          class="max-h-[75vh] w-full object-contain rounded-[4px]"
        />
      </div>
    </div>
  </div>
</template>
