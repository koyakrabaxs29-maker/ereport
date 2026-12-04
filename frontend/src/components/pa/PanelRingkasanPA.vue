<!-- File: frontend/src/components/PanelRingkasanPA.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
const DEVELOPER_ID_OULTRA29 = 'Oultra29';

defineProps<{
  daftarPaket: any[];
}>();

const DAFTAR_BIDANG_MAKRO = [
  { kode: 'BM', nama: 'Bidang Bina Marga' },
  { kode: 'BK', nama: 'Bidang Bina Konstruksi' },
  { kode: 'CK', nama: 'Bidang Cipta Karya' },
  { kode: 'SDA', nama: 'Bidang Sumber Daya Air' },
  { kode: 'TR', nama: 'Bidang Tata Ruang' },
];
</script>

<template>
  <section
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="w-full box-border bg-white border-y border-slate-200 px-8 py-6 space-y-5"
  >
    <div class="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <span class="text-xs font-mono uppercase tracking-wider text-blue-900 font-bold">
          Kendali Eksekutif Kepala Dinas (PA) • Lintas 5 Bidang Teknis
        </span>
        <h2 class="text-lg font-extrabold text-slate-900 mt-0.5">
          Rekapitulasi Makro Kinerja Bidang (Tanpa Detail Teknis Lapangan)
        </h2>
      </div>
      <span class="rounded-[4px] px-3 py-1 text-xs font-bold bg-slate-900 text-amber-300">
        Mode Pengawasan Eksekutif
      </span>
    </div>

    <div class="overflow-x-auto border border-slate-200">
      <table class="w-full text-left text-xs border-collapse">
        <thead class="bg-slate-100 text-slate-800 uppercase font-bold border-b border-slate-200">
          <tr>
            <th class="px-4 py-3">Kode Bidang</th>
            <th class="px-4 py-3">Nama Bidang Teknis</th>
            <th class="px-4 py-3 text-right">Total Pekerjaan Terdaftar</th>
            <th class="px-4 py-3 text-right">Sudah Ditugaskan ke Pengawas</th>
            <th class="px-4 py-3 text-right">Menunggu Penetapan PPK/PPTK</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-for="bidang in DAFTAR_BIDANG_MAKRO" :key="bidang.kode" class="hover:bg-slate-50">
            <td class="px-4 py-3 font-mono font-extrabold text-blue-900">{{ bidang.kode }}</td>
            <td class="px-4 py-3 font-semibold text-slate-900">{{ bidang.nama }}</td>
            <td class="px-4 py-3 text-right font-bold text-slate-900">
              {{ daftarPaket.filter((p) => p.kodeBidang === bidang.kode).length }} Paket
            </td>
            <td class="px-4 py-3 text-right font-bold text-emerald-700">
              {{ daftarPaket.filter((p) => p.kodeBidang === bidang.kode && p.pengawas).length }} Paket
            </td>
            <td class="px-4 py-3 text-right font-bold text-amber-700">
              {{ daftarPaket.filter((p) => p.kodeBidang === bidang.kode && !p.pengawas).length }} Paket
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
