<!-- File: frontend/src/components/FormLaporanDPUPR.vue -->
<!-- Developer ID: Oultra29 | Komponen Induk Form Laporan Pekerjaan DPUPR Kabupaten Karimun -->
<script setup lang="ts">
import { usePayloadGabunganFormLaporanOultra29 } from "./payloadGabunganFormLaporan";
import BagianIdentitasKontrakForm from "./BagianIdentitasKontrakForm.vue";
import HeaderFormLaporan from "./HeaderFormLaporan.vue";
import { useStateHarianFormLaporanOultra29 } from "../../composables/stateHarianFormLaporan";
import { computed, reactive, ref , watch } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  DAFTAR_BIDANG_LAPORAN,
  DAFTAR_TEMPLATE_LAPORAN,
  useFormLaporan,
  type KodeBidangDPUPR,
} from "../../composables/useFormLaporan";
import LaporanDokumentasiSection from "../laporan/LaporanDokumentasiSection.vue";
import LaporanRabProgressSection from "../laporan/LaporanRabProgressSection.vue";
import LaporanTenagaKerjaSection from "../laporan/LaporanTenagaKerjaSection.vue";
import LaporanTimeScheduleSection from "../laporan/LaporanTimeScheduleSection.vue";
import FormLaporanRincianHarian from "./FormLaporanRincianHarian.vue";
import LaporanPrintPreviewSection from "../laporan/LaporanPrintPreviewSection.vue";
import LaporanBulananSection from "../laporan/LaporanBulananSection.vue";
import {
  formatCatatanOtomatisOultra29,
  naikkanNomorLaporanOultra29,
  tambahSatuHariKalenderOultra29,
  useJadwalTimeScheduleDpuprOultra29,
  useRingkasanBulananDpuprOultra29,
} from "../../composables/useFormLaporanDpupr";

interface Props {
  apiBaseUrl?: string;
  accessToken?: string;
  defaultKodeBidang?: KodeBidangDPUPR;
  lockBidang?: boolean;
  paketAktif?: Record<string, any> | null;
  namaPelapor?: string;
  nipPelapor?: string;
  jabatanPelapor?: string;
}

const props = withDefaults(defineProps<Props>(), {
  apiBaseUrl: "http://127.0.0.1:3001",
  accessToken: "",
  defaultKodeBidang: "SDA",
  lockBidang: false,
  paketAktif: null,
  namaPelapor: "Ir. Ahmad Fauzi, ST",
  nipPelapor: "198405122010011008",
  jabatanPelapor: "Pengawas Teknis / Pelapor Lapangan",
});

const emit = defineEmits<{
  (e: "submitted", payload: Record<string, unknown>): void;
}>();

const {
  form,
  draftFoto,
  dokumentasiList,
  isUploadingFoto,
  isSubmitting,
  statusPesan,
  errorPesan,
  hasilTerakhir,
  infoBidangAktif,
  infoTemplateAktif,
  ambilKoordinatGps,
  unggahFotoDokumentasi,
  hapusDokumentasi,
  resolveUrlGambar,
  kirimLaporanKeServer,
  detailRealisasiItem,
  barisRabCetak,
  metadataKontrak,
  detailTenagaBahanAlat,
  cetakDokumenResmi,
} = useFormLaporan(props, (payload) => emit("submitted", payload));

const progresMingguIniOultra29 = computed(() => {
  const rows = Array.isArray(barisRabCetak.value) ? barisRabCetak.value : [];
  const totalBobotMingguIni = rows.reduce((acc: number, row: any) => {
    const val = Number(
      row?.bobotMingguIni ??
      row?.realisasiMingguIni ??
      row?.progresMingguIni ??
      row?.bobotRealisasiMingguIni ??
      0
    );
    return acc + (Number.isFinite(val) ? val : 0);
  }, 0);
  if (totalBobotMingguIni > 0) {
    return Number(totalBobotMingguIni.toFixed(2));
  }
  const fallbackMingguan = Number(
    (form as Record<string, any>).progresMingguIni ??
    (metadataKontrak.value as Record<string, any> | null)?.progresMingguIni ??
    form.progresFisik ??
    0
  );
  return Number.isFinite(fallbackMingguan) ? Number(fallbackMingguan.toFixed(2)) : 0;
});

watch(
  [() => props.paketAktif, () => metadataKontrak.value],
  () => {
    const pkt = (props.paketAktif || {}) as Record<string, any>;
    const meta = (metadataKontrak.value || {}) as Record<string, any>;
    const kegiatanVal =
      pkt.namaKegiatan ||
      pkt.kegiatanNama ||
      pkt.kegiatan ||
      meta.namaKegiatan ||
      meta.kegiatan ||
      "";
    if (kegiatanVal && !(form as Record<string, any>).namaKegiatan) {
      (form as Record<string, any>).namaKegiatan = kegiatanVal;
      (form as Record<string, any>).kegiatan = kegiatanVal;
    }
    const penyediaVal =
      pkt.namaPenyediaJasa ||
      pkt.penyediaJasa ||
      pkt.namaPerusahaanPenyedia ||
      meta.namaPenyediaJasa ||
      meta.penyediaJasa ||
      "";
    if (penyediaVal && !form.namaPenyediaJasa) {
      form.namaPenyediaJasa = penyediaVal;
    }
    const konsultanVal =
      pkt.namaKonsultanPengawas ||
      pkt.konsultanPengawas ||
      pkt.namaPerusahaanKonsultan ||
      meta.namaKonsultanPengawas ||
      meta.konsultanPengawas ||
      "";
    if (konsultanVal && !form.namaKonsultanPengawas) {
      form.namaKonsultanPengawas = konsultanVal;
    }
  },
  { immediate: true, deep: true }
);

const isLanjutHariBerikutnyaOultra29 = ref(false);

const kirimDanLanjutHariBerikutnyaOultra29 = async () => {
  if (isSubmitting.value || isUploadingFoto.value || isLanjutHariBerikutnyaOultra29.value) return;
  isLanjutHariBerikutnyaOultra29.value = true;
  try {
    await kirimLaporanKeServer();
    if (errorPesan.value || !hasilTerakhir.value) return;

    const tglBerikutnya = tambahSatuHariKalenderOultra29(form.tanggalLaporan);
    if (tglBerikutnya) {
      form.tanggalLaporan = tglBerikutnya;
      tanggalPickerHarian.value = tglBerikutnya;
      catatanHarianKhusus.value = formatCatatanOtomatisOultra29(tglBerikutnya);
    }

    const nomorBerikutnya = naikkanNomorLaporanOultra29(form.nomorLaporan);
    if (nomorBerikutnya) {
      form.nomorLaporan = nomorBerikutnya;
    }

    simpanDraftTenagaKerjaOultra29(false);
    statusPesan.value = `Laporan tersimpan. Form dilanjutkan ke tanggal ${form.tanggalLaporan} (${DEVELOPER_ID_OULTRA29}).`;
  } finally {
    isLanjutHariBerikutnyaOultra29.value = false;
  }
};

const pejabatSistemOultra29 = computed(() => {
  const pkt = (props.paketAktif || {}) as Record<string, any>;
  const meta = metadataKontrak.value;
  return {
    namaPpk:
      pkt.namaPpk ||
      pkt.ppkNama ||
      infoBidangAktif.value.kepalaBidang ||
      "Sesuai Data Sistem PPK",
    nipPpk:
      pkt.nipPpk ||
      pkt.ppkNip ||
      infoBidangAktif.value.nipKabid ||
      "-",
    namaPptk:
      pkt.namaPptk ||
      pkt.pptkNama ||
      meta?.namaPptk ||
      "Sesuai Data Sistem PPTK",
    nipPptk:
      pkt.nipPptk ||
      pkt.pptkNip ||
      meta?.nipPptk ||
      "-",
    namaPembantuPptk:
      pkt.namaPembantuPptk ||
      pkt.pembantuPptkNama ||
      meta?.namaPembantuPptk ||
      "Sesuai Data Sistem Pembantu PPTK",
    nipPembantuPptk:
      pkt.nipPembantuPptk ||
      pkt.pembantuPptkNip ||
      meta?.nipPembantuPptk ||
      "-",
  };
});

// Developer ID: Oultra29 | Delegasi state & watcher laporan harian ke modul terpisah
const {
  isModeLaporanHarian,
  catatanHarianKhusus,
  jamMulaiHarian,
  jamSelesaiHarian,
  cuacaHarian,
  peralatanKerjaHarian,
  tenagaKerjaHarian,
  statusPekerjaHarianOultra29,
  simpanDraftTenagaKerjaOultra29,
  muatTemplateTenagaKerjaOultra29,
  simpanTemplateTenagaKerjaOultra29,
  tambahBarisTenagaKerjaOultra29,
  hapusBarisTenagaKerjaOultra29,
  resetTenagaKerjaOultra29,
  bahanBangunanHarian,
  tambahBarisBahanHarianOultra29,
  namaInspektorHarian,
  namaPelaksanaHarian,
  tanggalPickerHarian,
} = useStateHarianFormLaporanOultra29(form);

// Developer ID: Oultra29 | Delegasi computed mode & payload gabungan ke composable terpisah
const {
  isModeTenagaKerja,
  isModeLaporanBulanan,
  isModeTimeSchedule,
  bulananSyncOultra29,
  timeScheduleSyncOultra29,
  metadataKontrakGabunganOultra29,
  detailLaporanHarianGabunganOultra29,
  dataBulananGabunganOultra29,
  dataTimeScheduleGabunganOultra29,
} = useModePayloadFormLaporan({
  form,
  barisRabCetak,
  metadataKontrak,
  infoBidangAktif,
  pejabatSistemOultra29,
  namaPelapor: props.namaPelapor,
  catatanHarianKhusus,
  jamMulaiHarian,
  jamSelesaiHarian,
  cuacaHarian,
  peralatanKerjaHarian,
  tenagaKerjaHarian,
  bahanBangunanHarian,
  namaInspektorHarian,
  namaPelaksanaHarian,
});

// Developer ID: Oultra29 | Composable mode & payload gabungan
import { useModePayloadFormLaporan } from "../../composables/useModePayloadFormLaporan";
</script>

<template>
  <div
    class="w-full box-border px-0 py-6 space-y-6 overflow-x-hidden"
  >
    <!-- Panel Input Form Terintegrasi (Disembunyikan saat Cetak PDF) -->
    <section
      class="print:hidden w-full box-border bg-white border-y border-slate-200 rounded-none shadow-sm px-8 py-6 space-y-5"
    >
      <!-- Header Aksi & Bagian 1: Pemilihan Bidang/Kategori [Oultra29] -->
      <HeaderFormLaporan
        :info-template-aktif="infoTemplateAktif"
        :is-mode-laporan-harian="isModeLaporanHarian"
        :is-mode-tenaga-kerja="isModeTenagaKerja"
        :is-submitting="isSubmitting"
        :is-uploading-foto="isUploadingFoto"
        :is-lanjut-hari-berikutnya-oultra29="isLanjutHariBerikutnyaOultra29"
        :status-pesan="statusPesan"
        :error-pesan="errorPesan"
        :form="form"
        :lock-bidang="props.lockBidang"
        :daftar-bidang-laporan="DAFTAR_BIDANG_LAPORAN"
        :daftar-template-laporan="DAFTAR_TEMPLATE_LAPORAN"
        :kirim-dan-lanjut-hari-berikutnya-oultra29="kirimDanLanjutHariBerikutnyaOultra29"
        :kirim-laporan-ke-server="kirimLaporanKeServer"
      />

      <!-- Bagian 2-3B: Identitas Kontrak, Lokasi, Penyedia, Konsultan & Pejabat [Oultra29] -->
      <BagianIdentitasKontrakForm v-if="!isModeTenagaKerja"
        
        :form="form"
        :pejabat-sistem-oultra29="pejabatSistemOultra29"
        :is-mode-tenaga-kerja="isModeTenagaKerja"
        :is-mode-laporan-bulanan="isModeLaporanBulanan"
        :is-mode-time-schedule="isModeTimeSchedule"
        :ambil-koordinat-gps="ambilKoordinatGps"
      />

      <!-- 4A. FORM DINAMIS: TABEL RAB KONTRAK & REALISASI 10 KOLOM (FRM-DPUPR-KRM-02A) -->
      <LaporanRabProgressSection
        v-show="!isModeTenagaKerja && !isModeLaporanHarian && !isModeLaporanBulanan && !isModeTimeSchedule"
        :api-base-url="props.apiBaseUrl"
        :access-token="props.accessToken"
        :paket-id="form.paketId"
        :kode-bidang="form.kodeBidang"
        :nama-paket-default="form.namaPaket"
        @update:progres-kumulatif="(val: number) => (form.progresFisik = val)"
        @update:detail-realisasi="(items: any[]) => (detailRealisasiItem = items)"
        @update:baris-cetak="(rows: any[]) => (barisRabCetak = rows)"
        @update:metadata-kontrak="(meta: any) => (metadataKontrak = meta)"
      />

      <!-- 4B. FORM DINAMIS: MOBILISASI TENAGA KERJA, BAHAN & PERALATAN (FRM-DPUPR-KRM-02B) -->
      <LaporanTenagaKerjaSection
        v-show="isModeTenagaKerja && !isModeLaporanHarian && !isModeLaporanBulanan && !isModeTimeSchedule"
        :tenaga-kerja-pria="form.tenagaKerjaPria"
        :tenaga-kerja-wanita="form.tenagaKerjaWanita"
        :paket-id="form.paketId"
        :kode-bidang="form.kodeBidang"
        :nama-paket="form.namaPaket"
        :tanggal-laporan="form.tanggalLaporan"
        :metadata-kontrak="metadataKontrakGabunganOultra29"
        :detail-laporan-harian="{ catatanHariIni: catatanHarianKhusus, jamMulai: jamMulaiHarian, jamSelesai: jamSelesaiHarian, cuaca: cuacaHarian, peralatanKerja: peralatanKerjaHarian, tenagaKerja: tenagaKerjaHarian, bahanBangunan: bahanBangunanHarian, namaInspektor: namaInspektorHarian, namaPelaksanaLapangan: namaPelaksanaHarian }"
        @update:total-pria="(v: number) => (form.tenagaKerjaPria = v)"
        @update:total-wanita="(v: number) => (form.tenagaKerjaWanita = v)"
        @update:detail-tenaga-bahan-alat="(d: any) => (detailTenagaBahanAlat = d)"
      />

      <!-- Form Laporan Bulanan Kemajuan Pekerjaan (Oultra29 - Agregasi 4/5 Minggu = 1 Bulan) -->
      <LaporanBulananSection
        v-show="isModeLaporanBulanan && !isModeLaporanHarian && !isModeTimeSchedule"
        :progres-fisik="Number(form.progresFisik || 0)"
        :nama-paket="form.namaPaket"
        :lokasi-kegiatan="form.lokasiKegiatan"
        :nomor-laporan="form.nomorLaporan"
        :tanggal-laporan="form.tanggalLaporan"
        :nama-pelapor="namaPelapor || ''"
        :nip-pelapor="nipPelapor || ''"
        :nama-kepala-bidang="infoBidangAktif.kepalaBidang"
        :nip-kepala-bidang="infoBidangAktif.nipKabid"
        :baris-rab-cetak="barisRabCetak"
        :metadata-kontrak="metadataKontrak"
        @update:progres-fisik="(val: number) => (form.progresFisik = val)"
        @update:data-bulanan="(payload: any) => { bulananSyncOultra29.payload = payload; }"
      />

      <!-- 4C. FORM DINAMIS: TIME SCHEDULE -->
      <LaporanTimeScheduleSection
        v-show="isModeTimeSchedule"
        :progres-fisik="Number(form.progresFisik || 0)"
        :nama-paket="form.namaPaket"
        :lokasi-kegiatan="form.lokasiKegiatan"
        :nomor-laporan="form.nomorLaporan"
        :nama-pelapor="namaPelapor"
        :nip-pelapor="nipPelapor"
        :nama-kepala-bidang="infoBidangAktif.kepalaBidang"
        :nip-kepala-bidang="infoBidangAktif.nipKabid"
        :baris-rab-cetak="barisRabCetak"
        :metadata-kontrak="metadataKontrak"
        @update:progres-fisik="(val: number) => (form.progresFisik = val)"
        @update:data-time-schedule="(payload: any) => { timeScheduleSyncOultra29.payload = payload; }"
      />

      <FormLaporanRincianHarian
        v-model:tanggal-picker-harian="tanggalPickerHarian"
        v-model:jam-mulai-harian="jamMulaiHarian"
        v-model:jam-selesai-harian="jamSelesaiHarian"
        v-model:cuaca-harian="cuacaHarian"
        v-model:peralatan-kerja-harian="peralatanKerjaHarian"
        :is-mode-laporan-harian="isModeLaporanHarian"
        :is-mode-tenaga-kerja="isModeTenagaKerja"
        :nama-pelapor="namaPelapor || ''"
        :nip-pelapor="nipPelapor || ''"
        :catatan-harian-khusus="catatanHarianKhusus"
        :tenaga-kerja-harian="tenagaKerjaHarian"
        :status-pekerja-harian-oultra29="statusPekerjaHarianOultra29"
        :bahan-bangunan-harian="bahanBangunanHarian"
        :tambah-baris-tenaga-kerja-oultra29="tambahBarisTenagaKerjaOultra29"
        :hapus-baris-tenaga-kerja-oultra29="hapusBarisTenagaKerjaOultra29"
        :reset-tenaga-kerja-oultra29="resetTenagaKerjaOultra29"
        :simpan-template-tenaga-kerja-oultra29="simpanTemplateTenagaKerjaOultra29"
        :tambah-baris-bahan-harian-oultra29="tambahBarisBahanHarianOultra29"
      />

      <!-- 5. Uraian Pelaksanaan & Kendala [Oultra29] -->
      <div v-show="!isModeTenagaKerja && !isModeLaporanBulanan && !isModeTimeSchedule" class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            Uraian Pelaksanaan Pekerjaan
          </label>
          <textarea
            v-model="form.uraianPekerjaan"
            rows="3"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">
            Kendala Lapangan &amp; Mitigasi
          </label>
          <textarea
            v-model="form.kendalaDanMitigasi"
            rows="3"
            class="w-full rounded-[4px] border border-slate-300 px-3 py-2"
          />
        </div>
      </div>

      <!-- 6. Sub-komponen Unggah & Galeri Dokumentasi Lapangan -->
      <LaporanDokumentasiSection
        v-show="!isModeTenagaKerja && !isModeLaporanBulanan && !isModeTimeSchedule"
        :draft-foto="draftFoto"
        :dokumentasi-list="dokumentasiList"
        :is-uploading-foto="isUploadingFoto"
        :resolve-url-gambar="resolveUrlGambar"
        @pilih-file="unggahFotoDokumentasi"
        @hapus-foto="hapusDokumentasi"
      />
    </section>

    <!-- Sub-komponen Lembar Pratinjau & Cetak Resmi DPUPR (Sinkron 100% dengan Form Input) -->
    <LaporanPrintPreviewSection
      :form="form"
      :info-bidang-aktif="infoBidangAktif"
      :info-template-aktif="infoTemplateAktif"
      :dokumentasi-list="dokumentasiList"
      :nama-pelapor="form.namaPengawasLapangan || props.namaPelapor"
      :nip-pelapor="props.nipPelapor"
      :jabatan-pelapor="props.jabatanPelapor"
      :resolve-url-gambar="resolveUrlGambar"
      :baris-rab-cetak="barisRabCetak"
      :metadata-kontrak="metadataKontrakGabunganOultra29"
      :detail-laporan-harian="detailLaporanHarianGabunganOultra29"
      :detail-tenaga-bahan-alat="detailTenagaBahanAlat"
      :data-bulanan="dataBulananGabunganOultra29"
      :data-time-schedule="dataTimeScheduleGabunganOultra29"
    />
  </div>
</template>
