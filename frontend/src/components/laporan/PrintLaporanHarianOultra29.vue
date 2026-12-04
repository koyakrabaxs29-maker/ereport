<!-- File: frontend/src/components/laporan/PrintLaporanHarianOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import { formatCatatanHariIniOultra29 } from "../../composables/usePrintLaporanOultra29";
import type { DetailLaporanHarianOultra29 } from "./LaporanPrintPreviewSection.vue";
import type { MetadataKontrakOultra29 } from "./laporanSharedOultra29";

const props = defineProps<{
  judulDokumenAktif: string;
  form: {
    tanggalLaporan: string;
    namaPaket: string;
    lokasiKegiatan: string;
    uraianPekerjaan: string;
  };
  namaPelapor: string;
  nipPelapor: string;
  metadataKontrak?: MetadataKontrakOultra29 | null;
  detailLaporanHarian?: DetailLaporanHarianOultra29 | null;
  statusVerifikasi?: string;
}>();

const barisTenagaHarian = computed(() => {
  const sumber = Array.isArray(props.detailLaporanHarian?.tenagaKerja)
    ? props.detailLaporanHarian.tenagaKerja
    : [];
  return sumber
    .map((item) => ({
      keahlian: String(item?.keahlian || "").trim(),
      jumlah: Number(item?.jumlah ?? 0) || 0,
    }))
    .filter((item) => item.keahlian.length > 0 || item.jumlah > 0);
});

const barisPeralatanHarian = computed(() => {
  const sumber =
    props.detailLaporanHarian?.peralatanKerja ||
    "- Peralatan Tukang Lengkap\n- Molen";
  return sumber
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
});

const barisBahanHarian = computed(() => {
  const sumber = props.detailLaporanHarian?.bahanBangunan || [];
  const totalBaris = Math.max(
    barisTenagaHarian.value.length,
    barisPeralatanHarian.value.length,
    sumber.length,
    6,
  );
  return Array.from({ length: totalBaris }, (_, idx) => {
    const uraian = (sumber[idx]?.uraian || "").trim();
    const masuk = (sumber[idx]?.masuk || "").trim();
    const bahanMasukGabung = [uraian, masuk].filter(Boolean).join(" · ");
    return {
      uraian,
      masuk: bahanMasukGabung,
      diterima: (sumber[idx]?.diterima || "").trim(),
      ditolak: (sumber[idx]?.ditolak || "").trim(),
    };
  });
});

const barisUraianHarianCetak = computed(() => {
  const lines = (props.form.uraianPekerjaan || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const minimal = 10;
  const hasil = [...lines];
  while (hasil.length < minimal) {
    hasil.push("");
  }
  return hasil;
});
</script>

<template>
  <div :data-dev-id="'Oultra29'" class="space-y-5">
    <div class="bg-white px-4 py-3 text-center text-slate-900">
      <h3
        class="mt-0.5 text-base font-extrabold tracking-[0.1em] uppercase text-slate-900"
      >
        {{ judulDokumenAktif }}
      </h3>
    </div>

    <div
      class="rounded-[4px] border border-slate-200 bg-slate-50/70 px-4 py-3 space-y-1.5 text-xs text-slate-800 leading-snug"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 items-start">
        <div class="flex items-start gap-1.5 min-w-0">
          <span class="w-36 shrink-0 font-semibold text-slate-700"
            >Catatan Pada Hari ini</span
          >
          <span class="shrink-0 text-slate-500">:</span>
          <span class="flex-1 min-w-0 font-medium text-slate-900 break-words">{{
            formatCatatanHariIniOultra29(
              detailLaporanHarian?.catatanHariIni || form.tanggalLaporan,
            )
          }}</span>
        </div>
        <div class="flex items-start gap-1.5 min-w-0">
          <span class="w-36 shrink-0 font-semibold text-slate-700"
            >Kontraktor</span
          >
          <span class="shrink-0 text-slate-500">:</span>
          <span class="flex-1 min-w-0 font-medium text-slate-900 break-words">{{
            metadataKontrak?.namaPenyediaJasa || "-"
          }}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 items-start">
        <div class="flex items-start gap-1.5 min-w-0">
          <span class="w-36 shrink-0 font-semibold text-slate-700"
            >Pekerjaan</span
          >
          <span class="shrink-0 text-slate-500">:</span>
          <span class="flex-1 min-w-0 font-medium text-slate-900 break-words">{{
            form.namaPaket || "-"
          }}</span>
        </div>
        <div class="flex items-start gap-1.5 min-w-0">
          <span class="w-36 shrink-0 font-semibold text-slate-700"
            >Pelaksana</span
          >
          <span class="shrink-0 text-slate-500">:</span>
          <span class="flex-1 min-w-0 font-medium text-slate-900 break-words">{{
            detailLaporanHarian?.namaPelaksanaLapangan ||
            namaPelapor ||
            "-"
          }}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 items-start">
        <div class="flex items-start gap-1.5 min-w-0">
          <span class="w-36 shrink-0 font-semibold text-slate-700"
            >Kegiatan</span
          >
          <span class="shrink-0 text-slate-500">:</span>
          <span class="flex-1 min-w-0 font-medium text-slate-900 break-words">{{
            metadataKontrak?.namaKegiatan || form.lokasiKegiatan || "-"
          }}</span>
        </div>
        <div class="flex items-start gap-1.5 min-w-0">
          <span class="w-36 shrink-0 font-semibold text-slate-700"
            >Pengawas Lapangan</span
          >
          <span class="shrink-0 text-slate-500">:</span>
          <span class="flex-1 min-w-0 font-medium text-slate-900 break-words">{{
            namaPelapor || "-"
          }}</span>
        </div>
      </div>
    </div>

    <div class="overflow-x-auto rounded-[4px] border border-slate-200 bg-white">
      <table class="w-full border-collapse text-[11px] text-slate-800">
        <thead>
          <tr class="bg-white text-slate-900 border-b border-slate-300">
            <th
              colspan="2"
              class="px-3 py-2 text-center font-bold tracking-wide uppercase"
            >
              TENAGA KERJA
            </th>
            <th
              colspan="3"
              class="px-3 py-2 text-center font-bold tracking-wide uppercase"
            >
              BAHAN BANGUNAN
            </th>
            <th
              class="px-3 py-2 text-center font-bold tracking-wide uppercase"
            >
              PERALATAN KERJA
            </th>
          </tr>
          <tr class="bg-slate-100 text-slate-700 border-b border-slate-200">
            <th class="px-2.5 py-1.5 text-center font-semibold w-16">
              JUMLAH
            </th>
            <th class="px-2.5 py-1.5 text-left font-semibold">KEAHLIAN</th>
            <th class="px-2.5 py-1.5 text-center font-semibold">
              YANG MASUK
            </th>
            <th class="px-2.5 py-1.5 text-center font-semibold">
              YANG DITERIMA
            </th>
            <th class="px-2.5 py-1.5 text-center font-semibold">
              YANG DITOLAK
            </th>
            <th class="px-3 py-1.5 text-left font-semibold">
              DAFTAR PERALATAN
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr
            v-for="(tk, idx) in barisTenagaHarian"
            :key="tk.keahlian || idx"
            class="hover:bg-slate-50/70"
          >
            <td
              class="px-2.5 py-1.5 text-center font-semibold text-slate-900"
            >
              {{ tk.jumlah ? tk.jumlah : "-" }}
            </td>
            <td class="px-2.5 py-1.5 text-left text-slate-800">
              {{ tk.keahlian }}
            </td>
            <td class="px-2.5 py-1.5 text-center text-slate-700">
              {{ barisBahanHarian[idx]?.masuk || "-" }}
            </td>
            <td class="px-2.5 py-1.5 text-center text-slate-700">
              {{ barisBahanHarian[idx]?.diterima || "-" }}
            </td>
            <td class="px-2.5 py-1.5 text-center text-slate-700">
              {{ barisBahanHarian[idx]?.ditolak || "-" }}
            </td>
            <td
              :data-dev-id="'Oultra29'"
              class="px-3 py-1.5 text-left align-middle text-slate-700"
            >
              {{ barisPeralatanHarian[idx] || "" }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      class="rounded-[4px] border border-slate-200 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-800 flex flex-wrap items-center justify-between gap-4"
    >
      <div class="flex items-center gap-2">
        <span class="font-semibold text-slate-700">Pekerjaan di Mulai</span>
        <span class="text-slate-500">:</span>
        <span class="font-medium text-slate-900">
          Jam {{ detailLaporanHarian?.jamMulai || "08:00" }} s.d.
          {{ detailLaporanHarian?.jamSelesai || "16:00" }} WIB
        </span>
      </div>
      <div class="flex items-center gap-2">
        <span class="font-semibold text-slate-700">Cuaca</span>
        <span class="text-slate-500">:</span>
        <span class="font-medium text-slate-900">{{
          detailLaporanHarian?.cuaca || "-"
        }}</span>
      </div>
    </div>

    <div
      class="rounded-[4px] border border-slate-200 bg-white overflow-hidden text-[11px] text-slate-800"
    >
      <div
        class="border-b border-slate-300 bg-white px-3 py-2 text-center font-bold tracking-wide uppercase text-slate-900"
      >
        PEKERJAAN YANG DISELENGGARAKAN PADA HARI INI
      </div>
      <div class="divide-y divide-slate-200">
        <div
          v-for="(baris, idx) in barisUraianHarianCetak"
          :key="idx"
          class="min-h-[24px] px-3.5 py-1 text-slate-800"
        >
          {{ baris }}
        </div>
      </div>
    </div>
    <div class="pt-6 space-y-6 text-center text-[11px] text-slate-800 avoid-page-break">
      <div
        v-if="statusVerifikasi"
        class="mx-auto flex flex-wrap items-center justify-center gap-2 rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-700 print:bg-white"
      >
        <span class="font-semibold">Status TTE:</span>
        <span class="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
          Penyedia: {{ ["TERKIRIM", "DITINJAU_PPTK", "DISETUJUI_PPK"].includes(String(statusVerifikasi).toUpperCase()) ? "TTE Penyedia -> Konsultan Pengawas" : String(statusVerifikasi).toUpperCase() === "PERLU_PERBAIKAN" ? "Perlu Revisi Penyedia Jasa" : "Draft / Menunggu TTE Penyedia" }}
        </span>
        <span class="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 font-medium text-sky-900">
          Konsultan: {{ ["DITINJAU_PPTK", "DISETUJUI_PPK"].includes(String(statusVerifikasi).toUpperCase()) ? "Diperiksa, Diverifikasi & TTE Konsultan" : String(statusVerifikasi).toUpperCase() === "TERKIRIM" ? "Antrean Periksa, Verifikasi & TTE Konsultan" : "Menunggu TTE Penyedia Jasa" }}
        </span>
        <span class="rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
          Pejabat Tujuan (Pembantu PPTK): {{ String(statusVerifikasi).toUpperCase() === "DISETUJUI_PPK" ? "TTE & Pengesahan Selesai" : ["TERKIRIM", "DITINJAU_PPTK"].includes(String(statusVerifikasi).toUpperCase()) ? "Menunggu Setelah TTE Konsultan" : "Menunggu Verifikasi & TTE Konsultan" }}
        </span>
      </div>
      <div class="grid grid-cols-2 gap-8">
        <div>
          <p class="text-slate-700">
            Diperiksa Oleh,<br />
            <strong class="uppercase">{{ metadataKontrak?.namaKonsultanPengawas || "CV/PT (Konsultan Pengawas)" }}</strong>
          </p>
          <div class="h-14"></div>
          <p class="font-bold underline text-slate-900">
            {{ detailLaporanHarian?.namaInspektor || "Nama Lengkap" }}
          </p>
          <p class="text-slate-700">Inspector</p>
        </div>

        <div>
          <p class="text-slate-700">
            Dibuat Oleh,<br />
            <strong class="uppercase">{{ metadataKontrak?.namaPenyediaJasa || "CV/PT (Penyedia Jasa)" }}</strong>
          </p>
          <div class="h-14"></div>
          <p class="font-bold underline text-slate-900">
            {{ detailLaporanHarian?.pengawasLapangan || namaPelapor || "Nama Lengkap" }}
          </p>
          <p class="text-slate-700">Pengawas Lapangan</p>
        </div>
      </div>

      <div class="flex justify-center pt-2">
        <div class="min-w-[240px]">
          <p class="text-slate-700">
            Disetujui Oleh,<br />
            <strong class="uppercase text-slate-900">Pembantu PPTK</strong>
          </p>
          <div class="h-14"></div>
          <p class="font-bold underline text-slate-900">
            {{ detailLaporanHarian?.namaPembantuPptk || metadataKontrak?.namaPembantuPptk || "Nama Lengkap" }}
          </p>
          <p class="text-slate-700">
            NIP. {{ detailLaporanHarian?.nipPembantuPptk || metadataKontrak?.nipPembantuPptk || "-" }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>