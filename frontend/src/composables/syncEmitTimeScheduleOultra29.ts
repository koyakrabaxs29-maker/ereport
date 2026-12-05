import { watch, type ComputedRef, type Ref } from "vue";

// Developer ID: Oultra29 | Helper sinkronisasi & emit payload Time Schedule ke komponen induk
export function useSyncEmitTimeScheduleOultra29(params: {
  kegiatan: Ref<string>;
  pekerjaan: Ref<string>;
  nomorSpk: Ref<string>;
  masaPemeliharaanDefault: Ref<string>;
  namaPpk: Ref<string>;
  nipPpk: Ref<string>;
  namaKonsultan: Ref<string>;
  jabatanKonsultan: Ref<string>;
  namaPenyedia: Ref<string>;
  jabatanPenyedia: Ref<string>;
  rows: Ref<any[]>;
  totalBobot: ComputedRef<number>;
  totalKumulatif: ComputedRef<number>;
  pelaksanaanPerMinggu: ComputedRef<number[]>;
  kumulatifPerMinggu: ComputedRef<number[]>;
  rencanaPerMinggu: ComputedRef<number[]>;
  deviasiPerMinggu: ComputedRef<number[]>;
  slotAktif: ComputedRef<number>;
  totalMingguDinamis: ComputedRef<number>;
  emit: (...args: any[]) => void;
}) {
  const {
    kegiatan,
    pekerjaan,
    nomorSpk,
    masaPemeliharaanDefault,
    namaPpk,
    nipPpk,
    namaKonsultan,
    jabatanKonsultan,
    namaPenyedia,
    jabatanPenyedia,
    rows,
    totalBobot,
    totalKumulatif,
    pelaksanaanPerMinggu,
    kumulatifPerMinggu,
    rencanaPerMinggu,
    deviasiPerMinggu,
    slotAktif,
    totalMingguDinamis,
    emit,
  } = params;

  watch(
    [
      kegiatan,
      pekerjaan,
      nomorSpk,
      masaPemeliharaanDefault,
      namaPpk,
      nipPpk,
      namaKonsultan,
      jabatanKonsultan,
      namaPenyedia,
      jabatanPenyedia,
      rows,
      totalBobot,
      totalKumulatif,
      pelaksanaanPerMinggu,
      kumulatifPerMinggu,
      rencanaPerMinggu,
      deviasiPerMinggu,
      slotAktif,
      totalMingguDinamis,
    ],
    () => {
      const fisik = Math.min(100, Math.max(0, totalKumulatif.value));
      emit("update:progresFisik", fisik);
      emit("update:dataTimeSchedule", {
        kegiatan: kegiatan.value,
        pekerjaan: pekerjaan.value,
        nomorSpk: nomorSpk.value,
        masaPemeliharaanDefault: masaPemeliharaanDefault.value,
        namaPpk: namaPpk.value,
        nipPpk: nipPpk.value,
        namaKonsultan: namaKonsultan.value,
        jabatanKonsultan: jabatanKonsultan.value,
        namaPenyedia: namaPenyedia.value,
        jabatanPenyedia: jabatanPenyedia.value,
        rows: rows.value,
        totalBobot: totalBobot.value,
        totalKumulatif: fisik,
        pelaksanaanPerMinggu: pelaksanaanPerMinggu.value,
        kumulatifPerMinggu: kumulatifPerMinggu.value,
        rencanaPerMinggu: rencanaPerMinggu.value,
        deviasiPerMinggu: deviasiPerMinggu.value,
        slotAktif: slotAktif.value,
        totalMingguDinamis: totalMingguDinamis.value,
      });
    },
    { deep: true, immediate: true },
  );
}
