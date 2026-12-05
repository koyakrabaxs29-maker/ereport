<script setup lang="ts">
import { computed } from "vue";
import ChainBadgeIndicator from "../shared/ChainBadgeIndicator.vue";
import LaporanPrintPreviewSection from "../laporan/LaporanPrintPreviewSection.vue";
import VerifikasiKartuDokumentasi from "./VerifikasiKartuDokumentasi.vue";
import { useVerifikasiKartuLaporanItem } from "../../composables/useVerifikasiKartuLaporanItem";
import { isPeranKonsultanPengawas, type ItemDokumentasiLaporan, type ItemLaporanVerifikasi } from "../../composables/useVerifikasiPptk";

const props = defineProps<{
  lap: ItemLaporanVerifikasi; catatan: string; bisaMemverifikasi: boolean;
  peranVerifikator: string; verifyingId: string; labelTombolSetuju: string;
  formatTanggal: (tgl: string) => string; resolveUrlFoto: (dok: ItemDokumentasiLaporan) => string;
  badgeStatusClass: (status: string) => string; labelStatusVerifikasi: (status: string) => string;
}>();

const emit = defineEmits<{
  (e: "update:catatan", val: string): void;
  (e: "buka-foto", dok: ItemDokumentasiLaporan): void;
  (e: "aksi", lap: ItemLaporanVerifikasi, status: "DISETUJUI" | "REVISI"): void;
}>();

const {
  tampilkanFormatKontraktor, judulDokumenResmi, formKontraktor, infoBidangFormat,
  infoTemplateFormat, metadataKontrakFormat, dokumentasiFormat, barisRabCetakFormat,
  detailTenagaBahanAlatFormat, detailHarianFormat, dataBulananFormat,
  dataTimeScheduleFormat, resolveUrlGambarFormat,
} = useVerifikasiKartuLaporanItem(props);

const jabatanPeninjauAktif = computed(() =>
  isPeranKonsultanPengawas(props.peranVerifikator) ? "Konsultan Pengawas" : props.peranVerifikator || "Pengawas Lapangan",
);
const isKonsultanAktif = computed(() => isPeranKonsultanPengawas(props.peranVerifikator));
const isPenyediaAktif = computed(() => ["PENYEDIA_JASA", "PENYEDIA", "KONTRAKTOR"].some((k) => String(props.peranVerifikator || "").toUpperCase().includes(k)));
</script>

<template>
  <article class="rounded-xl border border-slate-200 bg-slate-50/60 p-5 shadow-xs transition hover:border-sky-300">
    <div class="flex flex-col gap-2 border-b border-slate-200 pb-3 md:flex-row md:items-start md:justify-between">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-md bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-white">
            {{ judulDokumenResmi }}
          </span>
          <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold" :class="badgeStatusClass(lap.statusVerifikasi)">
            {{ labelStatusVerifikasi(lap.statusVerifikasi) }}
          </span>
          <span class="text-xs text-slate-500">
            Tanggal: <strong>{{ formatTanggal(lap.tanggalLaporan) }}</strong>
            <template v-if="lap.periodeKe"> - Periode Ke-{{ lap.periodeKe }}</template>
          </span>
        </div>
        <h3 class="mt-1.5 text-sm font-bold text-slate-900">{{ lap.paket?.namaPaket || `Paket ID: ${lap.paketId}` }}</h3>
        <p v-if="lap.paket?.kodePaket" class="text-xs font-mono text-slate-500">Kode Paket: {{ lap.paket.kodePaket }}</p>
      </div>
      <div class="flex flex-col items-start md:items-end gap-1">
        <ChainBadgeIndicator v-if="lap.publicChainId || lap.chainHash" :chain-id="lap.publicChainId || 'CHAIN-LAPORAN'" :chain-hash="lap.chainHash || ''" />
        <span class="text-[11px] font-mono text-slate-400">ID: {{ lap.id.slice(0, 8) }}...</span>
      </div>
    </div>

    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div class="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="text-[11px] font-medium uppercase text-slate-500">Realisasi Fisik</span>
        <p class="mt-0.5 text-lg font-extrabold text-sky-900">{{ Number(lap.realisasiBobotPersen ?? 0).toFixed(2) }}%</p>
      </div>
      <div class="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="text-[11px] font-medium uppercase text-slate-500">Deviasi Bobot</span>
        <p class="mt-0.5 text-lg font-extrabold" :class="Number(lap.deviasiBobotPersen ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'">
          {{ Number(lap.deviasiBobotPersen ?? 0) >= 0 ? "+" : "" }}{{ Number(lap.deviasiBobotPersen ?? 0).toFixed(2) }}%
        </p>
      </div>
      <div class="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="text-[11px] font-medium uppercase text-slate-500">Tenaga Kerja / Foto</span>
        <p class="mt-0.5 text-sm font-bold text-slate-800">{{ lap.jumlahTenagaKerja ?? "-" }} Orang • {{ lap.dokumentasi?.length ?? 0 }} Foto</p>
      </div>
    </div>

    <div class="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
      <div><span class="font-semibold text-slate-900">Uraian Pekerjaan:</span><p class="mt-0.5 whitespace-pre-line">{{ lap.uraianPekerjaan }}</p></div>
      <div v-if="lap.kendalaLapangan"><span class="font-semibold text-amber-800">Kendala Lapangan:</span><p class="mt-0.5">{{ lap.kendalaLapangan }}</p></div>
      <div v-if="lap.rencanaTindakLanjut"><span class="font-semibold text-sky-900">Rencana Tindak Lanjut:</span><p class="mt-0.5">{{ lap.rencanaTindakLanjut }}</p></div>
    </div>

    <div class="mt-3 flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2">
      <span class="text-xs font-bold text-sky-950">{{ judulDokumenResmi }} — Realisasi {{ formKontraktor.progresFisik.toFixed(2) }}%</span>
      <button type="button" class="rounded-md border border-sky-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer" @click="tampilkanFormatKontraktor = !tampilkanFormatKontraktor">
        {{ tampilkanFormatKontraktor ? "Sembunyikan Format Lembar" : "Tampilkan Format Lembar" }}
      </button>
    </div>

    <div v-if="tampilkanFormatKontraktor" class="mt-3 space-y-3 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3">
      <LaporanPrintPreviewSection
        :form="formKontraktor" :info-bidang-aktif="infoBidangFormat" :info-template-aktif="infoTemplateFormat"
        :dokumentasi-list="dokumentasiFormat" :nama-pelapor="detailHarianFormat.pengawasLapangan" :nip-pelapor="''"
        :jabatan-pelapor="jabatanPeninjauAktif" :resolve-url-gambar="resolveUrlGambarFormat"
        :baris-rab-cetak="barisRabCetakFormat" :metadata-kontrak="metadataKontrakFormat"
        :detail-tenaga-bahan-alat="detailTenagaBahanAlatFormat" :detail-laporan-harian="detailHarianFormat"
        :data-bulanan="dataBulananFormat" :data-time-schedule="dataTimeScheduleFormat"
      />
    </div>

    <VerifikasiKartuDokumentasi :dokumentasi="lap.dokumentasi || []" :resolve-url-foto="resolveUrlFoto" @buka-foto="emit('buka-foto', $event)" />

    <div v-if="bisaMemverifikasi" class="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-3.5 md:flex-row md:items-end">
      <div class="flex-1">
        <label class="block text-[11px] font-semibold uppercase tracking-wide text-slate-600">Catatan Verifikasi &amp; Pengiriman ({{ peranVerifikator }})</label>
        <input :value="catatan" type="text" placeholder="Catatan ACC atau alasan revisi yang dikirim kembali ke Kontraktor..." class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none" @input="emit('update:catatan', ($event.target as HTMLInputElement).value)" />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button v-if="!isPenyediaAktif" type="button" class="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition cursor-pointer" :disabled="verifyingId === lap.id" @click="emit('aksi', lap, 'REVISI')">
          {{ verifyingId === lap.id ? "Mengirim..." : isKonsultanAktif ? "Kirim Revisi ke Kontraktor" : "Kembalikan Revisi (Penyedia)" }}
        </button>
        <button type="button" class="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 disabled:opacity-50 transition cursor-pointer" :disabled="verifyingId === lap.id" @click="emit('aksi', lap, 'DISETUJUI')">
          {{ verifyingId === lap.id ? "Mengirim..." : isKonsultanAktif ? `Kirim (ACC) — ${labelTombolSetuju}` : labelTombolSetuju }}
        </button>
      </div>
    </div>
  </article>
</template>