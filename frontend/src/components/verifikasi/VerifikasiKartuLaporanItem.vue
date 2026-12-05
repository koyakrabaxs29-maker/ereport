<!-- File: frontend/src/components/verifikasi/VerifikasiKartuLaporanItem.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, ref } from "vue";
import ChainBadgeIndicator from "../shared/ChainBadgeIndicator.vue";
import LaporanPrintPreviewSection from "../laporan/LaporanPrintPreviewSection.vue";
import type { ItemDokumentasiOultra29 } from "../../composables/useFormLaporanOultra29";
import type { MetadataKontrakOultra29 } from "../laporan/laporanSharedOultra29";
import {
  DEVELOPER_ID_OULTRA29,
  type ItemDokumentasiLaporan,
  type ItemLaporanVerifikasi,
} from "../../composables/useVerifikasiPptkOultra29";

const props = defineProps<{
  lap: ItemLaporanVerifikasi;
  catatan: string;
  bisaMemverifikasi: boolean;
  peranVerifikator: string;
  verifyingId: string;
  labelTombolSetuju: string;
  formatTanggal: (tgl: string) => string;
  resolveUrlFoto: (dok: ItemDokumentasiLaporan) => string;
  badgeStatusClass: (status: string) => string;
  labelStatusVerifikasi: (status: string) => string;
}>();

const emit = defineEmits<{
  (e: "update:catatan", val: string): void;
  (e: "buka-foto", dok: ItemDokumentasiLaporan): void;
  (e: "aksi", lap: ItemLaporanVerifikasi, status: "DISETUJUI" | "REVISI"): void;
}>();

const tampilkanFormatKontraktor = ref(true);

const lapAny = computed(() => props.lap as Record<string, any>);
const paketAny = computed(() => (props.lap.paket || {}) as Record<string, any>);
const spesifikAny = computed<Record<string, any>>(() => {
  const raw = lapAny.value.dataTemplateSpesifik || lapAny.value.spesifikasi || null;
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return typeof raw === "object" ? raw : {};
});

const lokasiPaket = computed(
  () =>
    paketAny.value.lokasiPekerjaan ||
    paketAny.value.lokasi ||
    (spesifikAny.value.lokasiKegiatan || lapAny.value.lokasiKegiatan) ||
    lapAny.value.lokasi ||
    paketAny.value.kodePaket ||
    "",
);

const formKontraktor = computed(() => ({
  jenisTemplate: props.lap.jenisLaporan || "LAPORAN_HARIAN",
  nomorLaporan: (spesifikAny.value.nomorLaporan || lapAny.value.nomorLaporan || props.lap.id),
  tanggalLaporan: props.lap.tanggalLaporan,
  paketId: props.lap.paketId,
  namaPaket: props.lap.paket?.namaPaket || `Paket ID: ${props.lap.paketId}`,
  lokasiKegiatan: lokasiPaket.value,
  latitude: (spesifikAny.value.latitude ?? lapAny.value.latitude ?? null),
  longitude: (spesifikAny.value.longitude ?? lapAny.value.longitude ?? null),
  progresFisik: Number(props.lap.realisasiBobotPersen ?? 0),
  realisasiKeuanganPersen: Number((spesifikAny.value.realisasiKeuanganPersen ?? lapAny.value.realisasiKeuanganPersen ?? 0)),
  tenagaKerjaPria: Number(props.lap.jumlahTenagaKerja ?? 0),
  tenagaKerjaWanita: Number((spesifikAny.value.tenagaKerjaWanita ?? lapAny.value.tenagaKerjaWanita ?? 0)),
  uraianPekerjaan: props.lap.uraianPekerjaan || "",
  kendalaDanMitigasi: props.lap.kendalaLapangan || "",
  catatanEvaluasiPptk: props.lap.rencanaTindakLanjut || "",
  statusVerifikasi: props.lap.statusVerifikasi,
}));

const infoBidangFormat = computed(() => ({
  nama: `Bidang ${props.lap.kodeBidang || "SDA"}`,
  kepalaBidang: paketAny.value.namaPptk || paketAny.value.namaPembantuPptk || "",
  nipKabid: paketAny.value.nipPptk || paketAny.value.nipPembantuPptk || "",
}));

const infoTemplateFormat = computed(() => ({
  judulResmi:
    props.lap.jenisLaporan === "LAPORAN_HARIAN"
      ? "LAPORAN HARIAN"
      : props.lap.jenisLaporan === "LAPORAN_BULANAN"
        ? "LAPORAN BULANAN"
        : props.lap.jenisLaporan === "LAPORAN_MINGGUAN_TENAGA_KERJA"
          ? "LAPORAN MINGGUAN TENAGA KERJA, BAHAN & PERALATAN"
          : props.lap.jenisLaporan || "LAPORAN KEMAJUAN PEKERJAAN",
  kodeDokumen: props.lap.paket?.kodePaket || props.lap.id.slice(0, 8),
}));

const metadataKontrakFormat = computed<MetadataKontrakOultra29>(() => ({
  namaKegiatan:
    paketAny.value.namaKegiatan ||
    paketAny.value.namaPaket ||
    props.lap.paket?.namaPaket ||
    "",
  namaPekerjaan:
    props.lap.paket?.namaPaket ||
    paketAny.value.namaPekerjaan ||
    "",
  lokasiPekerjaan: lokasiPaket.value,
  namaPenyediaJasa:
    paketAny.value.namaPenyediaJasa ||
    lapAny.value.namaPenyediaJasa ||
    (spesifikAny.value.pelapor?.namaLengkap || spesifikAny.value.namaPelapor || lapAny.value.namaPelapor) ||
    "Penyedia Jasa",
  namaKonsultanPengawas:
    paketAny.value.namaKonsultanPengawas ||
    lapAny.value.namaKonsultanPengawas ||
    "Konsultan Pengawas",
  namaPembantuPptk:
    paketAny.value.namaPembantuPptk ||
    lapAny.value.namaPembantuPptk ||
    "",
  nipPembantuPptk:
    paketAny.value.nipPembantuPptk ||
    lapAny.value.nipPembantuPptk ||
    "",
} as unknown as MetadataKontrakOultra29));

const dokumentasiFormat = computed<ItemDokumentasiOultra29[]>(() =>
  (props.lap.dokumentasi || []).map((dok, idx) => ({
    id: dok.id || `dok-${idx}`,
    idLokal: dok.id || `dok-${idx}`,
    judul: dok.judulDokumentasi || dok.judulFoto || `Dokumentasi #${idx + 1}`,
    judulFoto: dok.judulFoto || dok.judulDokumentasi || `Dokumentasi #${idx + 1}`,
    keterangan: dok.keteranganFoto || "",
    koordinat: dok.koordinatLokasi || "",
    tahapProgres: "",
    persentaseSaatFoto: Number(props.lap.realisasiBobotPersen ?? 0),
    urlFile: dok.urlFile || dok.filePathAman || "",
    publicChainId: dok.publicChainId,
    chainHash: dok.chainHash,
  })) as unknown as ItemDokumentasiOultra29[],
);

const detailHarianFormat = computed(() => {
  const existingTenaga = Array.isArray((spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.tenagaKerja)
    ? (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian).tenagaKerja
    : [];
  const jumlahNaker = Number(props.lap.jumlahTenagaKerja ?? 0);
  const tenagaKerja =
    existingTenaga.length > 0
      ? existingTenaga
      : jumlahNaker > 0
        ? [
            {
              keahlian: "Tenaga Kerja Lapangan",
              jumlah: jumlahNaker,
            },
          ]
        : [
            {
              keahlian: "Tenaga Kerja Lapangan",
              jumlah: 0,
            },
          ];

  return {
    catatanHariIni:
      (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.catatanHariIni ||
      props.lap.kendalaLapangan ||
      props.lap.rencanaTindakLanjut ||
      props.lap.tanggalLaporan,
    jamMulai: (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.jamMulai || "08:00",
    jamSelesai: (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.jamSelesai || "16:00",
    cuaca: (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.cuaca || "Cerah / Berawan",
    peralatanKerja:
      (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.peralatanKerja ||
      "- Peralatan Tukang Lengkap",
    tenagaKerja,
    bahanBangunan: Array.isArray((spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.bahanBangunan)
      ? (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian).bahanBangunan
      : [],
    namaInspektor:
      (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.namaInspektor ||
      props.peranVerifikator ||
      "Konsultan Pengawas",
    namaPelaksanaLapangan:
      (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.namaPelaksanaLapangan ||
      (spesifikAny.value.pelapor?.namaLengkap || spesifikAny.value.namaPelapor || lapAny.value.namaPelapor) ||
      "Pelaksana Lapangan",
    pengawasLapangan:
      (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.pengawasLapangan ||
      (spesifikAny.value.pelapor?.namaLengkap || spesifikAny.value.namaPelapor || lapAny.value.namaPelapor) ||
      "Pengawas Lapangan",
    namaPembantuPptk:
      (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.namaPembantuPptk ||
      paketAny.value.namaPembantuPptk ||
      "",
    nipPembantuPptk:
      (spesifikAny.value.detailLaporanHarian || lapAny.value.detailLaporanHarian)?.nipPembantuPptk ||
      paketAny.value.nipPembantuPptk ||
      "",
  };
});

const dataBulananFormat = computed(() => {
  const existing = (spesifikAny.value.dataBulanan || lapAny.value.dataBulanan || lapAny.value.detailBulanan || null);
  if (existing && Array.isArray(existing.items) && existing.items.length > 0) {
    return existing;
  }

  const realisasi = Number(props.lap.realisasiBobotPersen ?? 0);
  const rawLines = String(props.lap.uraianPekerjaan || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsedItems =
    rawLines.length > 0
      ? rawLines.map((line, idx) => {
          const share = Number((100 / rawLines.length).toFixed(2));
          return {
            nomorUrut: idx + 1,
            kategoriDivisi: "I. PEKERJAAN UTAMA",
            uraianPekerjaan: line,
            volumeJenisPekerjaan: "-",
            nilaiBobotPersen: share,
            tahapPenyelesaianPersen: realisasi,
          };
        })
      : [
          {
            nomorUrut: 1,
            kategoriDivisi: "I. PEKERJAAN UTAMA",
            uraianPekerjaan:
              props.lap.paket?.namaPaket || `Kemajuan Pekerjaan (${props.lap.jenisLaporan})`,
            volumeJenisPekerjaan: "-",
            nilaiBobotPersen: 100,
            tahapPenyelesaianPersen: realisasi,
          },
        ];

  const blnKe = Number(props.lap.periodeKe || 1);
  const romawi = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

  return {
    ...(existing || {}),
    kegiatan: lokasiPaket.value || paketAny.value.namaKegiatan || "-",
    pekerjaan: props.lap.paket?.namaPaket || paketAny.value.namaPekerjaan || "-",
    instansi: existing?.instansi || "DPUPR Kabupaten Karimun",
    kontraktor: metadataKontrakFormat.value.namaPenyediaJasa || "-",
    bulanKe: existing?.bulanKe || romawi[blnKe - 1] || String(blnKe),
    tanggalPeriodeMulai: existing?.tanggalPeriodeMulai || props.lap.tanggalLaporan || "-",
    tanggalPeriodeSelesai: existing?.tanggalPeriodeSelesai || props.lap.tanggalLaporan || "-",
    items: parsedItems,
  };
});

function resolveUrlGambarFormat(urlFile: string): string {
  const cocok = (props.lap.dokumentasi || []).find(
    (d) => (d.urlFile || d.filePathAman || "") === urlFile,
  );
  return cocok ? props.resolveUrlFoto(cocok) : urlFile;
}
</script>

<template>
  <article
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="rounded-xl border border-slate-200 bg-slate-50/60 p-5 shadow-xs transition hover:border-sky-300"
  >
    <!-- Baris Atas: Identitas Laporan & Status -->
    <div
      class="flex flex-col gap-2 border-b border-slate-200 pb-3 md:flex-row md:items-start md:justify-between"
    >
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="rounded-md bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-white"
          >
            {{ lap.jenisLaporan }}
          </span>
          <span
            class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
            :class="badgeStatusClass(lap.statusVerifikasi)"
          >
            {{ labelStatusVerifikasi(lap.statusVerifikasi) }}
          </span>
          <span class="text-xs text-slate-500">
            Tanggal:
            <strong>{{ formatTanggal(lap.tanggalLaporan) }}</strong>
            <template v-if="lap.periodeKe"> - Periode Ke-{{ lap.periodeKe }}</template>
          </span>
        </div>

        <h3 class="mt-1.5 text-sm font-bold text-slate-900">
          {{ lap.paket?.namaPaket || `Paket ID: ${lap.paketId}` }}
        </h3>
        <p
          v-if="lap.paket?.kodePaket"
          class="text-xs font-mono text-slate-500"
        >
          Kode Paket: {{ lap.paket.kodePaket }}
        </p>
      </div>

      <div class="flex flex-col items-start md:items-end gap-1">
        <ChainBadgeIndicator
          v-if="lap.publicChainId || lap.chainHash"
          :chain-id="lap.publicChainId || 'CHAIN-LAP-OULTRA29'"
          :chain-hash="lap.chainHash || ''"
        />
        <span class="text-[11px] font-mono text-slate-400">
          ID: {{ lap.id.slice(0, 8) }}...
        </span>
      </div>
    </div>

    <!-- Indikator Alur TTE Berjenjang Laporan Harian (Oultra29) -->
    <div
      class="mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px]"
    >
      <span class="font-bold text-slate-600 mr-1">Alur TTE Harian:</span>
      <span class="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-semibold text-amber-900">
1. Pengawas Lapangan &rarr; 2. Pelaksana &rarr; 3. Direktur Penyedia
      </span>
      <span class="text-slate-400">&rarr;</span>
      <span
        class="rounded border px-2 py-0.5 font-semibold"
        :class="
          ['DITINJAU_PPTK', 'DISETUJUI_PPK'].includes(lap.statusVerifikasi)
            ? 'bg-sky-100 border-sky-300 text-sky-900'
            : 'bg-slate-50 border-slate-200 text-slate-500'
        "
      >
4. Inspector &rarr; 5. Supervisi Eng.
      </span>
      <span class="text-slate-400">&rarr;</span>
      <span
        class="rounded border px-2 py-0.5 font-semibold"
        :class="
          lap.statusVerifikasi === 'DISETUJUI_PPK'
            ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
            : 'bg-slate-50 border-slate-200 text-slate-500'
        "
      >
6. Direktur Konsultan (TTE Akhir)
      </span>
      <span
        v-if="lap.statusVerifikasi === 'PERLU_PERBAIKAN'"
        class="rounded border border-rose-300 bg-rose-100 px-2 py-0.5 font-bold text-rose-900"
      >
        KEMBALI KE KONTRAKTOR (REVISI)
      </span>
    </div>

    <!-- Ringkasan Progres & Uraian -->
    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div class="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="text-[11px] font-medium uppercase text-slate-500">
          Realisasi Fisik
        </span>
        <p class="mt-0.5 text-lg font-extrabold text-sky-900">
          {{ Number(lap.realisasiBobotPersen ?? 0).toFixed(2) }}%
        </p>
      </div>
      <div class="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="text-[11px] font-medium uppercase text-slate-500">
          Deviasi Bobot
        </span>
        <p
          class="mt-0.5 text-lg font-extrabold"
          :class="
            Number(lap.deviasiBobotPersen ?? 0) >= 0
              ? 'text-emerald-700'
              : 'text-rose-700'
          "
        >
          {{ Number(lap.deviasiBobotPersen ?? 0) >= 0 ? "+" : ""
          }}{{ Number(lap.deviasiBobotPersen ?? 0).toFixed(2) }}%
        </p>
      </div>
      <div class="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="text-[11px] font-medium uppercase text-slate-500">
          Tenaga Kerja / Foto
        </span>
        <p class="mt-0.5 text-sm font-bold text-slate-800">
          {{ lap.jumlahTenagaKerja ?? "-" }} Orang •
          {{ lap.dokumentasi?.length ?? 0 }} Foto
        </p>
      </div>
    </div>

    <div
      class="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-700"
    >
      <div>
        <span class="font-semibold text-slate-900">Uraian Pekerjaan:</span>
        <p class="mt-0.5 whitespace-pre-line">
          {{ lap.uraianPekerjaan }}
        </p>
      </div>
      <div v-if="lap.kendalaLapangan">
        <span class="font-semibold text-amber-800">Kendala Lapangan:</span>
        <p class="mt-0.5">{{ lap.kendalaLapangan }}</p>
      </div>
      <div v-if="lap.rencanaTindakLanjut">
        <span class="font-semibold text-sky-900">Rencana Tindak Lanjut:</span>
        <p class="mt-0.5">{{ lap.rencanaTindakLanjut }}</p>
      </div>
    </div>

    <!-- Toggle & Lembar Format Laporan Kontraktor (Oultra29) -->
    <div class="mt-3 flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2">
      <span class="text-xs font-bold text-sky-950">
        Format Lembar Laporan Kontraktor ({{ formKontraktor.jenisTemplate }}) — Realisasi {{ formKontraktor.progresFisik.toFixed(2) }}%
      </span>
      <button
        type="button"
        class="rounded-md border border-sky-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer"
        @click="tampilkanFormatKontraktor = !tampilkanFormatKontraktor"
      >
        {{ tampilkanFormatKontraktor ? "Sembunyikan Format Lembar" : "Tampilkan Format Lembar" }}
      </button>
    </div>

    <div v-if="tampilkanFormatKontraktor" class="mt-3 space-y-3 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3">
      <div class="grid grid-cols-1 gap-2 rounded border border-slate-200 bg-slate-50/80 px-3 py-2 text-[11px] text-slate-700 sm:grid-cols-3">
        <div>
          <span class="font-semibold text-slate-800">Realisasi Bobot:</span>
          <span class="ml-1 font-bold text-sky-900">{{ Number(lap.realisasiBobotPersen ?? 0).toFixed(2) }}%</span>
        </div>
        <div>
          <span class="font-semibold text-slate-800">Deviasi Bobot:</span>
          <span
            class="ml-1 font-bold"
            :class="Number(lap.deviasiBobotPersen ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'"
          >
            {{ Number(lap.deviasiBobotPersen ?? 0) >= 0 ? "+" : "" }}{{ Number(lap.deviasiBobotPersen ?? 0).toFixed(2) }}%
          </span>
        </div>
        <div>
          <span class="font-semibold text-slate-800">Total Tenaga Kerja:</span>
          <span class="ml-1 font-bold text-slate-900">{{ lap.jumlahTenagaKerja ?? 0 }} Orang</span>
        </div>
      </div>

      <LaporanPrintPreviewSection
        :form="formKontraktor"
        :info-bidang-aktif="infoBidangFormat"
        :info-template-aktif="infoTemplateFormat"
        :dokumentasi-list="dokumentasiFormat"
        :nama-pelapor="detailHarianFormat.pengawasLapangan"
        :nip-pelapor="''"
        :jabatan-pelapor="'Pengawas Lapangan'"
        :resolve-url-gambar="resolveUrlGambarFormat"
        :metadata-kontrak="metadataKontrakFormat"
        :detail-laporan-harian="detailHarianFormat"
        :data-bulanan="dataBulananFormat"
      />
    </div>

    <!-- Galeri Dokumentasi Lapangan -->
    <div v-if="lap.dokumentasi && lap.dokumentasi.length > 0" class="mt-3">
      <p class="mb-2 text-xs font-semibold text-slate-800">
        Dokumentasi Lapangan Terlampir ({{ lap.dokumentasi.length }} Berkas)
      </p>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="(dok, dIdx) in lap.dokumentasi"
          :key="dok.id || dIdx"
          class="group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs"
        >
          <div
            class="relative h-32 w-full cursor-pointer overflow-hidden bg-slate-100"
            @click="emit('buka-foto', dok)"
          >
            <img
              v-if="resolveUrlFoto(dok)"
              :src="resolveUrlFoto(dok)"
              :alt="dok.judulDokumentasi || dok.judulFoto || 'Foto Progres'"
              class="h-full w-full object-cover transition duration-200 group-hover:scale-105"
            />
            <div
              v-else
              class="flex h-full items-center justify-center text-xs text-slate-400"
            >
              Pratinjau tidak tersedia
            </div>
            <span
              v-if="dok.publicChainId"
              class="absolute bottom-1.5 left-1.5 rounded bg-slate-900/85 px-1.5 py-0.5 font-mono text-[10px] text-amber-300"
            >
              {{ dok.publicChainId }}
            </span>
          </div>
          <div class="p-2.5 text-xs">
            <p class="font-semibold text-slate-900 line-clamp-1">
              {{
                dok.judulDokumentasi || dok.judulFoto || `Foto #${dIdx + 1}`
              }}
            </p>
            <p
              v-if="dok.keteranganFoto"
              class="mt-0.5 text-[11px] text-slate-600 line-clamp-2"
            >
              {{ dok.keteranganFoto }}
            </p>
            <p
              v-if="dok.koordinatLokasi"
              class="mt-1 font-mono text-[10px] text-slate-500"
            >
              GPS: {{ dok.koordinatLokasi }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Panel Aksi Verifikasi PPTK / PPK -->
    <div
      v-if="bisaMemverifikasi"
      class="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-3.5 md:flex-row md:items-end"
    >
      <div class="flex-1">
        <label
          class="block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
        >
          Catatan TTE / Verifikasi &amp; Arahan Teknis ({{ peranVerifikator }})
        </label>
        <p class="mt-0.5 text-[11px] text-sky-800">
          Alur: Konsultan Pengawas → Kembali ke Kontraktor (bila revisi) → Kirim ke Pembantu PPTK → PPTK → PPK.
        </p>
        <input
          :value="catatan"
          type="text"
          placeholder="Contoh: Volume pekerjaan sesuai kurva S, lanjutkan tahap pengecoran berikutnya..."
          class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
          @input="
            emit('update:catatan', ($event.target as HTMLInputElement).value)
          "
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition cursor-pointer"
          :disabled="verifyingId === lap.id"
          @click="emit('aksi', lap, 'REVISI')"
        >
          {{ verifyingId === lap.id ? "Memproses..." : "Kembali ke Kontraktor (Revisi)" }}
        </button>

        <button
          type="button"
          class="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 disabled:opacity-50 transition cursor-pointer"
          :disabled="verifyingId === lap.id"
          @click="emit('aksi', lap, 'DISETUJUI')"
        >
          {{ verifyingId === lap.id ? "Menyimpan..." : labelTombolSetuju }}
        </button>
      </div>
    </div>
  </article>
</template>