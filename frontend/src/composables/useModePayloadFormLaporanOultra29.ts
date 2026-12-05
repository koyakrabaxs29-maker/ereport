import { computed, reactive, type ComputedRef, type Ref } from "vue";
import { usePayloadGabunganFormLaporanOultra29 } from "../components/shared/payloadGabunganFormLaporanOultra29";
import {
  useJadwalTimeScheduleDpuprOultra29,
  useRingkasanBulananDpuprOultra29,
} from "./useFormLaporanDpuprOultra29";

// Developer ID: Oultra29 | Computed mode laporan & sinkronisasi payload gabungan FormLaporanDPUPR
export function useModePayloadFormLaporanOultra29(params: {
  form: Record<string, any>;
  barisRabCetak: Ref<any[]>;
  metadataKontrak: Ref<any>;
  infoBidangAktif: ComputedRef<any>;
  pejabatSistemOultra29: ComputedRef<Record<string, any>>;
  namaPelapor?: string;
  catatanHarianKhusus: Ref<string>;
  jamMulaiHarian: Ref<string>;
  jamSelesaiHarian: Ref<string>;
  cuacaHarian: Ref<string>;
  peralatanKerjaHarian: any;
  tenagaKerjaHarian: any;
  bahanBangunanHarian: any;
  namaInspektorHarian: Ref<string>;
  namaPelaksanaHarian: Ref<string>;
}) {
  const {
    form,
    barisRabCetak,
    metadataKontrak,
    infoBidangAktif,
    pejabatSistemOultra29,
    namaPelapor,
    catatanHarianKhusus,
    jamMulaiHarian,
    jamSelesaiHarian,
    cuacaHarian,
    peralatanKerjaHarian,
    tenagaKerjaHarian,
    bahanBangunanHarian,
    namaInspektorHarian,
    namaPelaksanaHarian,
  } = params;

  const isModeTenagaKerja = computed(
    () => form.jenisTemplate === "LAPORAN_MINGGUAN_TENAGA_KERJA",
  );
  const isModeLaporanBulanan = computed(() => form.jenisTemplate === "LAPORAN_BULANAN");
  const isModeTimeSchedule = computed(() => form.jenisTemplate === "TIME_SCHEDULE");
  const bulananSyncOultra29 = reactive<{ payload: Record<string, any> | null }>({ payload: null });
  const ringkasanBulananData = useRingkasanBulananDpuprOultra29({
    form,
    barisRabCetak,
    metadataKontrak,
    namaPelapor,
  });
  const timeScheduleSyncOultra29 = reactive<{ payload: any }>({ payload: null });
  const _jadwalTimeScheduleComputedOultra29 = useJadwalTimeScheduleDpuprOultra29({
    form,
    barisRabCetak,
    metadataKontrak,
    infoBidangAktif,
    namaPelapor,
  });

  // Developer ID: Oultra29 | Delegasi payload gabungan ke modul terpisah
  const {
    metadataKontrakGabunganOultra29,
    detailLaporanHarianGabunganOultra29,
    dataBulananGabunganOultra29,
    dataTimeScheduleGabunganOultra29,
  } = usePayloadGabunganFormLaporanOultra29({
    form,
    metadataKontrak,
    pejabatSistemOultra29,
    infoBidangAktif,
    catatanHarianKhusus,
    jamMulaiHarian,
    jamSelesaiHarian,
    cuacaHarian,
    peralatanKerjaHarian,
    tenagaKerjaHarian,
    bahanBangunanHarian,
    namaInspektorHarian,
    namaPelaksanaHarian,
    bulananSyncOultra29,
    ringkasanBulananData,
    timeScheduleSyncOultra29,
    _jadwalTimeScheduleComputedOultra29,
  });

  return {
    isModeTenagaKerja,
    isModeLaporanBulanan,
    isModeTimeSchedule,
    bulananSyncOultra29,
    timeScheduleSyncOultra29,
    metadataKontrakGabunganOultra29,
    detailLaporanHarianGabunganOultra29,
    dataBulananGabunganOultra29,
    dataTimeScheduleGabunganOultra29,
  };
}
