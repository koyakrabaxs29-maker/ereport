import { computed, type ComputedRef, type Ref } from "vue";

// Developer ID: Oultra29 | Helper payload gabungan kontrak, harian, bulanan & time schedule FormLaporanDPUPR
export function usePayloadGabunganFormLaporanOultra29(params: {
  form: Record<string, any>;
  metadataKontrak: Ref<any>;
  pejabatSistemOultra29: ComputedRef<Record<string, any>>;
  infoBidangAktif: ComputedRef<{ nama?: string }>;
  catatanHarianKhusus: Ref<string>;
  jamMulaiHarian: Ref<string>;
  jamSelesaiHarian: Ref<string>;
  cuacaHarian: Ref<string>;
  peralatanKerjaHarian: Ref<string>;
  tenagaKerjaHarian: any;
  bahanBangunanHarian: any;
  namaInspektorHarian: Ref<string>;
  namaPelaksanaHarian: Ref<string>;
  bulananSyncOultra29: { payload?: any };
  ringkasanBulananData: any;
  timeScheduleSyncOultra29: { payload?: any };
  _jadwalTimeScheduleComputedOultra29: ComputedRef<any>;
}) {
  const {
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
  } = params;

  const metadataKontrakGabunganOultra29 = computed(() => {
    const base = (metadataKontrak.value || {}) as Record<string, any>;
    const pjb = pejabatSistemOultra29.value;
    return {
      ...base,
      nomorSpkKontrak: form.nomorSpkKontrak || base.nomorSpkKontrak || "00/000/000",
      tanggalSpkKontrak: form.tanggalSpkKontrak || base.tanggalSpkKontrak || "00 xx 0000",
      namaKegiatan: base.namaKegiatan || infoBidangAktif.value.nama || "",
      namaPekerjaan: form.namaPaket || base.namaPekerjaan || "",
      mingguKe: Number(base.mingguKe || 1),
      bulanKe: Number(base.bulanKe || 1),
      tanggalMulai: base.tanggalMulai || form.tanggalLaporan || "",
      tanggalSelesai: base.tanggalSelesai || form.tanggalLaporan || "",
      nilaiKontrakRab: Number(base.nilaiKontrakRab || 0),
      namaPenyediaJasa: form.namaPenyediaJasa || base.namaPenyediaJasa || "",
      namaDirekturPenyedia: form.namaDirekturPenyedia || base.namaDirekturPenyedia || "",
      namaPelaksanaTeknis: form.namaPelaksanaTeknis || base.namaPelaksanaTeknis || "",
      namaPengawasLapangan: form.namaPengawasLapangan || base.namaPengawasLapangan || "",
      namaKonsultanPengawas: form.namaKonsultanPengawas || base.namaKonsultanPengawas || "",
      namaDirekturKonsultan: form.namaDirekturKonsultan || base.namaDirekturKonsultan || "",
      namaSupervisiEngineering: form.namaSupervisiEngineering || base.namaSupervisiEngineering || "",
      namaInspector: form.namaInspector || base.namaInspector || "",
      namaPpk: pjb.namaPpk,
      nipPpk: pjb.nipPpk,
      namaPptk: pjb.namaPptk,
      nipPptk: pjb.nipPptk,
      namaPembantuPptk: pjb.namaPembantuPptk,
      nipPembantuPptk: pjb.nipPembantuPptk,
    };
  });

  const detailLaporanHarianGabunganOultra29 = computed(() => {
    const meta = metadataKontrakGabunganOultra29.value;
    const pjb = pejabatSistemOultra29.value;
    return {
      catatanHariIni: catatanHarianKhusus.value,
      jamMulai: jamMulaiHarian.value,
      jamSelesai: jamSelesaiHarian.value,
      cuaca: cuacaHarian.value,
      peralatanKerja: peralatanKerjaHarian.value,
      tenagaKerja: tenagaKerjaHarian,
      bahanBangunan: bahanBangunanHarian,
      nomorSpkKontrak: meta.nomorSpkKontrak,
      tanggalSpkKontrak: meta.tanggalSpkKontrak,
      namaKonsultanPengawas: meta.namaKonsultanPengawas,
      namaInspektor: form.namaInspector || namaInspektorHarian.value || meta.namaSupervisiEngineering || "",
      namaPenyediaJasa: meta.namaPenyediaJasa,
      pengawasLapangan: form.namaPengawasLapangan || namaPelaksanaHarian.value || "",
      namaPelaksanaLapangan: form.namaPengawasLapangan || form.namaPelaksanaTeknis || namaPelaksanaHarian.value || "",
      namaPembantuPptk: pjb.namaPembantuPptk,
      nipPembantuPptk: pjb.nipPembantuPptk,
      namaPptk: pjb.namaPptk,
      nipPptk: pjb.nipPptk,
    };
  });

  const dataBulananGabunganOultra29 = computed(() => {
    const base = (bulananSyncOultra29.payload || ringkasanBulananData || {}) as Record<string, any>;
    const meta = metadataKontrakGabunganOultra29.value;
    const pjb = pejabatSistemOultra29.value;
    return {
      ...base,
      nomorSpkKontrak: meta.nomorSpkKontrak,
      tanggalSpkKontrak: meta.tanggalSpkKontrak,
      namaPekerjaan: meta.namaPekerjaan,
      namaPenyediaJasa: meta.namaPenyediaJasa,
      namaDirekturPenyedia: form.namaDirekturPenyedia || base.namaDirekturPenyedia || "",
      namaKonsultanPengawas: meta.namaKonsultanPengawas,
      namaDirekturKonsultan: form.namaDirekturKonsultan || base.namaDirekturKonsultan || "",
      namaPpk: pjb.namaPpk,
      nipPpk: pjb.nipPpk,
      namaPptk: pjb.namaPptk,
      nipPptk: pjb.nipPptk,
    };
  });

  const dataTimeScheduleGabunganOultra29 = computed(() => {
    const base = (timeScheduleSyncOultra29.payload || _jadwalTimeScheduleComputedOultra29.value || {}) as Record<string, any>;
    const meta = metadataKontrakGabunganOultra29.value;
    const pjb = pejabatSistemOultra29.value;
    return {
      ...base,
      nomorSpkKontrak: meta.nomorSpkKontrak,
      tanggalSpkKontrak: meta.tanggalSpkKontrak,
      namaPekerjaan: meta.namaPekerjaan,
      namaPenyediaJasa: meta.namaPenyediaJasa,
      namaPenyedia: form.namaDirekturPenyedia || base.namaPenyedia || "",
      namaKonsultanPengawas: meta.namaKonsultanPengawas,
      namaKonsultan: form.namaDirekturKonsultan || base.namaKonsultan || "",
      namaPpk: pjb.namaPpk,
      nipPpk: pjb.nipPpk,
    };
  });

  return {
    metadataKontrakGabunganOultra29,
    detailLaporanHarianGabunganOultra29,
    dataBulananGabunganOultra29,
    dataTimeScheduleGabunganOultra29,
  };
}
