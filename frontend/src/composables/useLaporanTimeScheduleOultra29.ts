import { useSyncEmitTimeScheduleOultra29 } from "./syncEmitTimeScheduleOultra29";
import { useKurvaSTimeScheduleOultra29 } from "./kurvaSTimeScheduleOultra29";
// File: frontend/src/composables/useLaporanTimeScheduleOultra29.ts
// Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun
import { useTimeScheduleKontrolOultra29 } from "./useTimeScheduleKontrolOultra29";
import { computed, ref, watch, onMounted, onBeforeUnmount } from "vue";
import {
  bulatkan2DesimalOultra29,
  kelompokkanDivisiOultra29,
} from "../components/laporan/laporanSharedOultra29";
import {
  mingguRomawi,
  romawiBulan,
  segmenSkalaKurvaOultra29,
  parseTanggalKontrakOultra29,
  hitungDurasiMingguKontrakOultra29,
  buatMingguKosong,
  hitungSlotMingguAktif,
  bangunRowsDariMingguanOultra29,
  type BarisTimeScheduleOultra29,
  type DataTimeScheduleOultra29,
  type PropsLaporanTimeScheduleOultra29,
  type EmitLaporanTimeScheduleOultra29,
} from "./laporanTimeScheduleHelpersOultra29";

export {
  mingguRomawi,
  romawiBulan,
  segmenSkalaKurvaOultra29,
  parseTanggalKontrakOultra29,
  hitungDurasiMingguKontrakOultra29,
  buatMingguKosong,
  hitungSlotMingguAktif,
  bangunRowsDariMingguanOultra29,
  type BarisTimeScheduleOultra29,
  type DataTimeScheduleOultra29,
  type PropsLaporanTimeScheduleOultra29,
  type EmitLaporanTimeScheduleOultra29,
};

export function useLaporanTimeScheduleOultra29(
  props: PropsLaporanTimeScheduleOultra29,
  emit: EmitLaporanTimeScheduleOultra29,
) {
  const kegiatan = ref(
    props.lokasiKegiatan ||
      "Pembangunan / Rehabilitasi Prasarana Kabupaten Karimun",
  );
  const pekerjaan = ref(props.namaPaket || "");
  const nomorSpk = ref(props.nomorLaporan || "");
  const masaPemeliharaanDefault = ref("180 Hari Kalender");
  const namaPpk = ref(props.namaKepalaBidang || "Nama Lengkap");
  const nipPpk = ref(props.nipKepalaBidang || "NIP");
  const namaKonsultan = ref("Nama Lengkap");
  const jabatanKonsultan = ref("Direktur");
  const namaPenyedia = ref(props.namaPelapor || "Nama Lengkap");
  const jabatanPenyedia = ref("Direktur");

  const jumlahMingguManualOultra29 = ref<number>(0);

  const rows = ref<BarisTimeScheduleOultra29[]>(
    bangunRowsDariMingguanOultra29(
      props.barisRabCetak,
      props.metadataKontrak,
      masaPemeliharaanDefault.value,
      props.progresFisik,
    ),
  );

  watch(
    () => [
      props.barisRabCetak,
      props.metadataKontrak,
      props.namaPaket,
      props.lokasiKegiatan,
      props.nomorLaporan,
      props.namaPelapor,
      props.namaKepalaBidang,
      props.nipKepalaBidang,
    ],
    () => {
      if (props.namaPaket) pekerjaan.value = props.namaPaket;
      if (props.lokasiKegiatan) kegiatan.value = props.lokasiKegiatan;
      if (props.nomorLaporan) nomorSpk.value = props.nomorLaporan;
      if (props.namaPelapor) namaPenyedia.value = props.namaPelapor;
      if (props.namaKepalaBidang) namaPpk.value = props.namaKepalaBidang;
      if (props.nipKepalaBidang) nipPpk.value = props.nipKepalaBidang;
      if (props.metadataKontrak?.nomorSpkKontrak) {
        nomorSpk.value = String(props.metadataKontrak.nomorSpkKontrak);
      }

      if (Array.isArray(props.barisRabCetak) && props.barisRabCetak.length > 0) {
        rows.value = bangunRowsDariMingguanOultra29(
          props.barisRabCetak,
          props.metadataKontrak,
          masaPemeliharaanDefault.value,
          props.progresFisik,
        );
      }
    },
    { deep: true },
  );

  const slotAktif = computed(() => {
    const metaSlot = hitungSlotMingguAktif(props.metadataKontrak);
    let maxIdx = metaSlot;
    for (const r of rows.value) {
      (r.mingguPersen || []).forEach((val, i) => {
        if (Number(val || 0) > 0 && i > maxIdx) maxIdx = i;
      });
    }
    return Math.min(19, Math.max(0, maxIdx));
  });

  const totalBobot = computed(() =>
    bulatkan2DesimalOultra29(
      rows.value
        .filter((r: any) => !r?.isHeaderDivisi)
        .reduce((acc, r) => acc + Number(r.nilaiBobot || 0), 0),
    ),
  );

  const batasKolomManualOultra29 = ref<number | null>(null);

  const adaRencanaMingguan = computed<boolean>(() =>
    rows.value.some(
      (r) =>
        Array.isArray(r.rencanaMingguPersen) &&
        r.rencanaMingguPersen.some((n) => Number(n || 0) > 0),
    ),
  );

  const totalMingguDinamis = computed<number>(() => {
    const durasiKontrak = hitungDurasiMingguKontrakOultra29(
      props.metadataKontrak,
    );
    const metaBln = Number(props.metadataKontrak?.bulanKe || 1);
    const metaMgg = Number(props.metadataKontrak?.mingguKe || 1);
    const slotMeta =
      (Math.max(1, metaBln) - 1) * 4 + Math.min(4, Math.max(1, metaMgg));
    const manualSlot = Number(jumlahMingguManualOultra29.value || 0);

    let maxDataSlot = 0;
    for (const r of rows.value as any[]) {
      if (r?.isHeaderDivisi) continue;
      const arrM = Array.isArray(r?.mingguPersen) ? r.mingguPersen : [];
      const arrR = Array.isArray(r?.rencanaMingguPersen)
        ? r.rencanaMingguPersen
        : [];
      const len = Math.max(arrM.length, arrR.length);
      for (let i = 0; i < len; i++) {
        if (Number(arrM[i] || 0) !== 0 || Number(arrR[i] || 0) !== 0) {
          if (i + 1 > maxDataSlot) maxDataSlot = i + 1;
        }
      }
    }

    const idxSeratus = rencanaPerMinggu.value.findIndex(
      (v) => Number(v || 0) >= 100,
    );
    const slotSeratus = idxSeratus >= 0 ? idxSeratus + 1 : 0;
    const slotTerpakai = Math.max(maxDataSlot, slotSeratus);
    const bufferTambahan =
      slotSeratus > 0
        ? slotSeratus
        : maxDataSlot > durasiKontrak
          ? maxDataSlot + 1
          : durasiKontrak;

    let hasil = Math.min(
      156,
      Math.max(4, durasiKontrak, slotMeta, manualSlot, bufferTambahan),
    );

    if (batasKolomManualOultra29.value !== null) {
      const batasAman = Math.max(4, slotTerpakai, batasKolomManualOultra29.value);
      hasil = Math.min(hasil, batasAman);
    }

    return Math.min(156, Math.max(4, hasil));
  });

  const tambahMingguOultra29 = (tambahan: number) => {
    const target = Math.min(
      156,
      Math.max(4, totalMingguDinamis.value + tambahan),
    );
    jumlahMingguManualOultra29.value = target;
  };

  const bulanHeaderDinamis = computed(() => {
    const jumlahBulan = Math.max(1, Math.ceil(totalMingguDinamis.value / 4));
    const tMulai = parseTanggalKontrakOultra29(
      props.metadataKontrak?.tanggalMulai,
    );
    return Array.from({ length: jumlahBulan }, (_, bIdx) => {
      const sisaMinggu = totalMingguDinamis.value - bIdx * 4;
      const span = Math.max(1, Math.min(4, sisaMinggu));
      const labelRomawi = romawiBulan[bIdx] || String(bIdx + 1);
      let subTanggal = "";
      if (tMulai) {
        const awalBln = new Date(
          tMulai.getFullYear(),
          tMulai.getMonth() + bIdx,
          1,
        );
        subTanggal = awalBln.toLocaleDateString("id-ID", {
          month: "short",
          year: "2-digit",
        });
      }
      return {
        key: `bln-${bIdx + 1}`,
        label: subTanggal
          ? `BULAN ${labelRomawi} (${subTanggal})`
          : `BULAN ${labelRomawi}`,
        colspan: span,
        startIdx: bIdx * 4,
      };
    });
  });

  const pelaksanaanPerMinggu = computed<number[]>(() =>
    Array.from({ length: totalMingguDinamis.value }, (_, mIdx) =>
      bulatkan2DesimalOultra29(
        rows.value
          .filter((r: any) => !r?.isHeaderDivisi)
          .reduce((acc, r) => acc + Number(r.mingguPersen?.[mIdx] || 0), 0),
      ),
    ),
  );

  const kumulatifPerMinggu = computed<number[]>(() => {
    let jalan = 0;
    return pelaksanaanPerMinggu.value.map((val, mIdx) => {
      jalan = bulatkan2DesimalOultra29(jalan + Number(val || 0));
      return mIdx <= slotAktif.value ? jalan : 0;
    });
  });

  const rencanaPerMinggu = computed<number[]>(() => {
    if (adaRencanaMingguan.value) {
      let jalan = 0;
      return Array.from({ length: totalMingguDinamis.value }, (_, mIdx) => {
        const mVal = rows.value
          .filter((r: any) => !r?.isHeaderDivisi)
          .reduce(
            (acc, r) => acc + Number(r.rencanaMingguPersen?.[mIdx] || 0),
            0,
          );
        jalan = bulatkan2DesimalOultra29(jalan + mVal);
        return jalan;
      });
    }
    return Array.from({ length: totalMingguDinamis.value }, (_, mIdx) => {
      if (mIdx > slotAktif.value) return 0;
      return bulatkan2DesimalOultra29(
        rows.value
          .filter((r: any) => !r?.isHeaderDivisi)
          .reduce((s, r) => s + Number(r.rencanaPersen || 0), 0),
      );
    });
  });

  const deviasiPerMinggu = computed<number[]>(() =>
    Array.from({ length: totalMingguDinamis.value }, (_, mIdx) =>
      mIdx <= slotAktif.value
        ? bulatkan2DesimalOultra29(
            (kumulatifPerMinggu.value[mIdx] || 0) -
              (rencanaPerMinggu.value[mIdx] || 0),
          )
        : 0,
    ),
  );

  // Developer ID: Oultra29 | Delegasi rekap & koordinat kurva-S ke modul terpisah
  const {
    rekapPelaksanaan,
    totalKumulatif,
    rekapRencana,
    selisihDeviasi,
    coordsRencana,
    coordsPelaksanaan,
    pointsRencanaStr,
    pointsPelaksanaanStr,
  } = useKurvaSTimeScheduleOultra29({
    bulatkan2DesimalOultra29,
    pelaksanaanPerMinggu,
    kumulatifPerMinggu,
    rencanaPerMinggu,
    adaRencanaMingguan,
    totalMingguDinamis,
    slotAktif,
  });

  const tambahBaris = () => {
    rows.value.push({
      uraianPekerjaan: "",
      nilaiBobot: 0,
      mingguPersen: buatMingguKosong(),
      rencanaMingguPersen: buatMingguKosong(),
      masaPemeliharaan: masaPemeliharaanDefault.value || "180 Hari Kalender",
      pelaksanaanPersen: 0,
      kumulatifPersen: 0,
      rencanaPersen: 0,
      statusCptLambat: "-",
    });
  };

  const hapusBaris = (idx: number) => {
    rows.value.splice(idx, 1);
  };

  // Developer ID: Oultra29 | Delegasi watch sinkronisasi & emit ke modul terpisah
  useSyncEmitTimeScheduleOultra29({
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
  });

  const {
    draftRencanaSlotOultra29,
    parseAngkaInputOultra29,
    aturRencanaKumulatifSlotOultra29,
    tambahBulanKolomOultra29,
    hapusBulanKolomOultra29,
    tabelKurvaBoxRefOultra29,
    tinggiTabelKurvaPxOultra29,
    skalaKurvaTicksOultra29,
  } = useTimeScheduleKontrolOultra29({
    rows,
    rencanaPerMinggu,
    totalMingguDinamis,
    jumlahMingguManualOultra29,
    batasKolomManualOultra29,
  });

  return {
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
    slotAktif,
    totalBobot,
    adaRencanaMingguan,
    totalMingguDinamis,
    tambahMingguOultra29,
    bulanHeaderDinamis,
    pelaksanaanPerMinggu,
    kumulatifPerMinggu,
    rencanaPerMinggu,
    deviasiPerMinggu,
    rekapPelaksanaan,
    totalKumulatif,
    rekapRencana,
    selisihDeviasi,
    coordsRencana,
    coordsPelaksanaan,
    pointsRencanaStr,
    pointsPelaksanaanStr,
    tambahBaris,
    hapusBaris,
    draftRencanaSlotOultra29,
    parseAngkaInputOultra29,
    aturRencanaKumulatifSlotOultra29,
    tambahBulanKolomOultra29,
    hapusBulanKolomOultra29,
    tabelKurvaBoxRefOultra29,
    skalaKurvaTicksOultra29,
  };
}