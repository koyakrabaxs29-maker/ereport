<!-- File: frontend/src/components/shared/WorkspaceSummaryCards.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
const DEVELOPER_ID_OULTRA29 = 'Oultra29';

defineProps<{
  totalPaket: number;
  namaPaketAktif?: string;
  jumlahNotifikasi: number;
  jumlahDisetujui: number;
}>();
</script>

<template>
  <section
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="w-full px-5 sm:px-8 grid grid-cols-1 gap-4 md:grid-cols-3"
  >
    <div class="rounded-none bg-gradient-to-br from-sky-600 via-blue-600 to-indigo-700 px-6 py-5 text-white shadow-md">
      <div class="flex items-center justify-between">
        <p class="text-xs font-extrabold uppercase tracking-wider text-sky-100">Paket Pekerjaan Aktif</p>
        <span class="bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">Terdaftar</span>
      </div>
      <p class="mt-2 text-3xl font-black">
        {{ totalPaket }} <span class="text-sm font-semibold text-sky-100">Paket</span>
      </p>
      <p class="mt-1.5 text-xs text-sky-100/95 truncate">
        {{ namaPaketAktif || 'Masuk melalui sudut kanan atas untuk memuat' }}
      </p>
    </div>

    <div class="rounded-none bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 px-6 py-5 text-white shadow-md">
      <div class="flex items-center justify-between">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-100">Menunggu Verifikasi</p>
        <span class="bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">Berjenjang</span>
      </div>
      <p class="mt-2 text-3xl font-black">
        {{ jumlahNotifikasi }} <span class="text-sm font-semibold text-amber-100">Laporan</span>
      </p>
      <p class="mt-1.5 text-xs text-amber-100/95">
        Antrean tinjauan progres &amp; foto lapangan
      </p>
    </div>

    <div class="rounded-none bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 px-6 py-5 text-white shadow-md">
      <div class="flex items-center justify-between">
        <p class="text-xs font-extrabold uppercase tracking-wider text-emerald-100">Laporan Disetujui</p>
        <span class="bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">Terverifikasi</span>
      </div>
      <p class="mt-2 text-3xl font-black">
        {{ jumlahDisetujui }} <span class="text-sm font-semibold text-emerald-100">Dokumen</span>
      </p>
      <p class="mt-1.5 text-xs text-emerald-100/95">
        Valid sebagai dasar pencairan SIPeKaK
      </p>
    </div>
  </section>
</template>