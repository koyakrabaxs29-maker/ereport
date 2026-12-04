<!-- File: frontend/src/components/laporan/LaporanPrintPreviewSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import type {
  ItemDokumentasiOultra29,
  JenisTemplateLaporanDPUPR,
} from "../../composables/useFormLaporanOultra29";
import { usePrintLaporanOultra29 } from "../../composables/usePrintLaporanOultra29";
import PrintDokumentasiLampiranOultra29 from "./PrintDokumentasiLampiranOultra29.vue";
import PrintHeaderMetadataOultra29 from "./PrintHeaderMetadataOultra29.vue";
import PrintLaporanBulananOultra29 from "./PrintLaporanBulananOultra29.vue";
import PrintLaporanHarianOultra29 from "./PrintLaporanHarianOultra29.vue";
import PrintTabelKemajuanOultra29 from "./PrintTabelKemajuanOultra29.vue";
import PrintTabelTenagaKerjaOultra29 from "./PrintTabelTenagaKerjaOultra29.vue";
import PrintTandaTanganOultra29 from "./PrintTandaTanganOultra29.vue";
import PrintTimeScheduleOultra29 from "./PrintTimeScheduleOultra29.vue";
import {
  DEVELOPER_ID_OULTRA29,
  type BarisKalkulasiRabOultra29,
  type MetadataKontrakOultra29,
} from "./laporanSharedOultra29";

export interface DetailLaporanHarianOultra29 {
  catatanHariIni?: string;
  jamMulai?: string;
  jamSelesai?: string;
  cuaca?: string;
  peralatanKerja?: string;
  tenagaKerja?: Array<{ keahlian: string; jumlah: number }>;
  bahanBangunan?: Array<{
    uraian?: string;
    masuk?: string;
    diterima?: string;
    ditolak?: string;
  }>;
  namaInspektor?: string;
  namaPelaksanaLapangan?: string;
  pengawasLapangan?: string;
  pelaksana?: string;
  namaSupervisiEngineering?: string;
  namaDirekturKonsultan?: string;
  namaPembantuPptk?: string;
  nipPembantuPptk?: string;
}

const props = defineProps<{
  form: {
    jenisTemplate?: JenisTemplateLaporanDPUPR | string;
    nomorLaporan: string;
    tanggalLaporan: string;
    paketId: string;
    namaPaket: string;
    lokasiKegiatan: string;
    latitude: number | null;
    longitude: number | null;
    progresFisik: number;
    realisasiKeuanganPersen: number;
    tenagaKerjaPria: number;
    tenagaKerjaWanita: number;
    uraianPekerjaan: string;
    kendalaDanMitigasi: string;
    catatanEvaluasiPptk: string;
  };
  infoBidangAktif: {
    nama: string;
    kepalaBidang: string;
    nipKabid: string;
  };
  infoTemplateAktif: {
    judulResmi: string;
    kodeDokumen: string;
  };
  dokumentasiList: ItemDokumentasiOultra29[];
  namaPelapor: string;
  nipPelapor: string;
  jabatanPelapor: string;
  resolveUrlGambar: (urlFile: string) => string;
  barisRabCetak?: BarisKalkulasiRabOultra29[];
  metadataKontrak?: MetadataKontrakOultra29 | null;
  detailTenagaBahanAlat?: {
    daftarTenaga: any[];
    daftarBahanAlat: any[];
  } | null;
  detailLaporanHarian?: DetailLaporanHarianOultra29 | null;
  dataBulanan?: any;
  dataTimeSchedule?: any;
}>();

const isFormatLaporanHarian = computed(
  () => props.form.jenisTemplate === "LAPORAN_HARIAN",
);
const isFormatTenagaKerja = computed(
  () => props.form.jenisTemplate === "LAPORAN_MINGGUAN_TENAGA_KERJA",
);
const isTimeSchedule = computed(
  () => props.form.jenisTemplate === "TIME_SCHEDULE",
);

const judulDokumenAktif = computed(() => {
  if (isFormatLaporanHarian.value) return "LAPORAN HARIAN";
  if (isFormatTenagaKerja.value) {
    return "LAPORAN MINGGUAN TENAGA KERJA, BAHAN & PERALATAN";
  }
  return (
    props.infoTemplateAktif?.judulResmi || "LAPORAN MINGGUAN KEMAJUAN PEKERJAAN"
  );
});

const { cetakDokumenLaporan } = usePrintLaporanOultra29(isTimeSchedule);
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="space-y-3">
    <div
      :class="[
        'w-full mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-800 text-white rounded-[4px] shadow-sm print:hidden',
        isTimeSchedule ? 'max-w-[13in]' : 'max-w-[8.5in]',
      ]"
    >
      <div class="text-xs"></div>
      <button
        type="button"
        @click="cetakDokumenLaporan"
        class="px-4 py-1.5 rounded-[4px] bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs cursor-pointer shadow-sm"
      >
        Print
      </button>
    </div>

    <section
      id="dokumen-cetak-laporan-oultra29"
      :class="[
        'w-full mx-auto box-border bg-white border border-slate-200 print:border-none rounded-none shadow-sm print:shadow-none pt-[2cm] pb-[2cm] px-[1.5cm] print:p-0 space-y-5 text-slate-900 font-sans transition-all',
        isTimeSchedule ? 'max-w-[13in]' : 'max-w-[8.5in]',
      ]"
    >
      <PrintLaporanHarianOultra29
        v-if="isFormatLaporanHarian"
        :judul-dokumen-aktif="judulDokumenAktif"
        :form="form"
        :nama-pelapor="namaPelapor"
        :nip-pelapor="nipPelapor"
        :metadata-kontrak="metadataKontrak"
        :detail-laporan-harian="detailLaporanHarian"
      />

      <PrintLaporanBulananOultra29
        v-else-if="form.jenisTemplate === 'LAPORAN_BULANAN'"
        :form="form"
        :info-bidang-aktif="infoBidangAktif"
        :nama-pelapor="namaPelapor"
        :metadata-kontrak="metadataKontrak"
        :data-bulanan="dataBulanan"
      />

      <PrintTimeScheduleOultra29
        v-else-if="isTimeSchedule"
        :form="form"
        :info-bidang-aktif="infoBidangAktif"
        :nama-pelapor="namaPelapor"
        :metadata-kontrak="metadataKontrak"
        :data-time-schedule="dataTimeSchedule"
      />

      <template v-else>
        <PrintHeaderMetadataOultra29
          :judul-dokumen="judulDokumenAktif"
          :nama-paket-fallback="form.namaPaket"
          :tanggal-laporan-fallback="form.tanggalLaporan"
          :lokasi-kegiatan="form.lokasiKegiatan"
          :latitude="form.latitude"
          :longitude="form.longitude"
          :metadata-kontrak="metadataKontrak"
        />
        <PrintTabelKemajuanOultra29
          v-if="!isFormatTenagaKerja"
          :baris-rab-cetak="barisRabCetak"
        />
        <PrintTabelTenagaKerjaOultra29
          v-else
          :daftar-tenaga="detailTenagaBahanAlat?.daftarTenaga || []"
        />
        <PrintTandaTanganOultra29
          :metadata-kontrak="metadataKontrak"
          :default-nama-pptk="infoBidangAktif.kepalaBidang"
          :default-nip-pptk="infoBidangAktif.nipKabid"
          :mode-pejabat="isFormatTenagaKerja ? 'tenaga-kerja' : 'kemajuan'"
            :status-verifikasi="(form as any).statusVerifikasi"
        />
      </template>

      <PrintDokumentasiLampiranOultra29
        :dokumentasi-list="dokumentasiList"
        :resolve-url-gambar="resolveUrlGambar"
      />
    </section>
  </div>
</template>