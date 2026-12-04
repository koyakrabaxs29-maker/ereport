<!-- File: frontend/src/components/laporan/LaporanTimeScheduleSection.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from "vue";
import {
  bulatkan2DesimalOultra29,
  DEVELOPER_ID_OULTRA29,
  formatAngkaOultra29,
  kelompokkanDivisiOultra29,
} from "./laporanSharedOultra29";

export interface BarisTimeScheduleOultra29 {
  uraianPekerjaan: string;
  nilaiBobot: number;
  mingguPersen: number[];
  rencanaMingguPersen?: number[];
  masaPemeliharaan: string;
  pelaksanaanPersen: number;
  kumulatifPersen: number;
  rencanaPersen: number;
  statusCptLambat: string;
}

export interface DataTimeScheduleOultra29 {
  kegiatan: string;
  pekerjaan: string;
  nomorSpk: string;
  masaPemeliharaanDefault: string;
  namaPpk: string;
  nipPpk: string;
  namaKonsultan: string;
  jabatanKonsultan: string;
  namaPenyedia: string;
  jabatanPenyedia: string;
  rows: BarisTimeScheduleOultra29[];
  totalBobot: number;
  totalKumulatif: number;
  pelaksanaanPerMinggu?: number[];
  kumulatifPerMinggu?: number[];
  rencanaPerMinggu?: number[];
  deviasiPerMinggu?: number[];
  slotAktif?: number;
  totalMingguDinamis?: number;
}

const props = defineProps<{
  progresFisik: number;
  namaPaket: string;
  lokasiKegiatan: string;
  nomorLaporan: string;
  namaPelapor: string;
  nipPelapor: string;
  namaKepalaBidang: string;
  nipKepalaBidang: string;
  barisRabCetak?: any[];
  metadataKontrak?: Record<string, any> | null;
}>();

const emit = defineEmits<{
  (e: "update:progresFisik", val: number): void;
  (e: "update:dataTimeSchedule", payload: DataTimeScheduleOultra29): void;
}>();

const mingguRomawi = ["I", "II", "III", "IV"] as const;
const romawiBulan = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
] as const;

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

const parseTanggalKontrakOultra29 = (val: any): Date | null => {
  if (!val) return null;
  const d = new Date(String(val));
  return Number.isNaN(d.getTime()) ? null : d;
};

const jumlahMingguManualOultra29 = ref<number>(0);

const hitungDurasiMingguKontrakOultra29 = (
  meta?: Record<string, any> | null,
): number => {
  const tMulai = parseTanggalKontrakOultra29(
    meta?.tanggalMulai || meta?.tglMulai || meta?.startDate,
  );
  const tSelesai = parseTanggalKontrakOultra29(
    meta?.tanggalSelesai || meta?.tglSelesai || meta?.endDate,
  );
  if (tMulai && tSelesai && tSelesai.getTime() >= tMulai.getTime()) {
    const selisihHari = Math.max(
      7,
      Math.ceil(
        (tSelesai.getTime() - tMulai.getTime()) / (1000 * 60 * 60 * 24),
      ) + 1,
    );
    return Math.min(156, Math.max(4, Math.ceil(selisihHari / 7)));
  }

  const langsungMinggu = Number(
    meta?.jumlahMinggu || meta?.totalMinggu || meta?.durasiMinggu || 0,
  );
  if (langsungMinggu > 0) {
    return Math.min(156, Math.max(4, Math.ceil(langsungMinggu)));
  }

  const teksDurasi = String(
    meta?.waktuPelaksanaan ||
      meta?.masaPelaksanaan ||
      meta?.jangkaWaktu ||
      meta?.durasi ||
      "",
  );
  const angkaMatch = teksDurasi.match(/(\d+(?:[.,]\d+)?)/);
  if (angkaMatch) {
    const n = Number(angkaMatch[1].replace(",", "."));
    if (n > 0) {
      if (/tahun|multi\s*year/i.test(teksDurasi))
        return Math.min(156, Math.max(4, Math.ceil(n * 52)));
      if (/minggu|mgg/i.test(teksDurasi))
        return Math.min(156, Math.max(4, Math.ceil(n)));
      if (/bulan|bln/i.test(teksDurasi))
        return Math.min(156, Math.max(4, Math.ceil(n * 4.33)));
      return Math.min(156, Math.max(4, Math.ceil(n / 7)));
    }
  }

  const blnKontrak = Math.max(
    1,
    Number(meta?.jumlahBulanKontrak || meta?.jumlahBulan || meta?.bulanKe || 1),
  );
  return Math.min(156, Math.max(4, Math.ceil(blnKontrak * 4)));
};

const buatMingguKosong = (panjang = 20): number[] =>
  Array.from({ length: Math.max(4, panjang) }, () => 0);

const hitungSlotMingguAktif = (
  meta?: Record<string, any> | null,
  totalSlot = 20,
): number => {
  const bln = Math.max(1, Number(meta?.bulanKe || 1));
  const mgg = Math.min(4, Math.max(1, Number(meta?.mingguKe || 1)));
  const slotMeta = Math.max(0, (bln - 1) * 4 + (mgg - 1));
  return Math.min(Math.max(0, totalSlot - 1), slotMeta);
};

const bangunRowsDariMingguanOultra29 = (
  rabRows: any[] | undefined,
  meta: Record<string, any> | null | undefined,
  pemeliharaanDefault: string,
  fallbackFisik: number,
): any[] => {
  if (!Array.isArray(rabRows) || rabRows.length === 0) {
    return [
      {
        isHeaderDivisi: true,
        kategoriDivisi: "I. PEKERJAAN PERSIAPAN",
        uraianPekerjaan: "I. PEKERJAAN PERSIAPAN",
        nilaiBobot: 0,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: "",
        pelaksanaanPersen: 0,
        kumulatifPersen: 0,
        rencanaPersen: 0,
        statusCptLambat: "",
      },
      {
        isHeaderDivisi: false,
        nomorUrutDivisi: "1",
        uraianPekerjaan: "Persiapan Lapangan & Mobilisasi",
        nilaiBobot: 10,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: 10,
        kumulatifPersen: 10,
        rencanaPersen: 10,
        statusCptLambat: "Sesuai",
      },
      {
        isHeaderDivisi: true,
        kategoriDivisi: "II. PEKERJAAN TANAH & KONSTRUKSI",
        uraianPekerjaan: "II. PEKERJAAN TANAH & KONSTRUKSI",
        nilaiBobot: 0,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: "",
        pelaksanaanPersen: 0,
        kumulatifPersen: 0,
        rencanaPersen: 0,
        statusCptLambat: "",
      },
      {
        isHeaderDivisi: false,
        nomorUrutDivisi: "1",
        uraianPekerjaan: "Pekerjaan Konstruksi / Saluran Utama",
        nilaiBobot: 60,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: Number(fallbackFisik || 40),
        kumulatifPersen: Number(fallbackFisik || 50),
        rencanaPersen: 50,
        statusCptLambat: "Sesuai",
      },
      {
        isHeaderDivisi: false,
        nomorUrutDivisi: "2",
        uraianPekerjaan: "Penyelesaian & Serah Terima",
        nilaiBobot: 30,
        mingguPersen: buatMingguKosong(),
        rencanaMingguPersen: buatMingguKosong(),
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: 10,
        kumulatifPersen: 20,
        rencanaPersen: 20,
        statusCptLambat: "Sesuai",
      },
    ];
  }

  const slotAktif = hitungSlotMingguAktif(
    meta,
    Math.max(20, hitungDurasiMingguKontrakOultra29(meta)),
  );
  const grouped = kelompokkanDivisiOultra29(rabRows as any);
  const outRows: any[] = [];

  for (const grup of grouped) {
    const divLabel = String(grup?.divisi || "I. PEKERJAAN UTAMA").trim();
    const items = Array.isArray(grup?.items) ? grup.items : [];

    outRows.push({
      isHeaderDivisi: true,
      kategoriDivisi: divLabel,
      uraianPekerjaan: divLabel,
      nilaiBobot: 0,
      mingguPersen: buatMingguKosong(),
      rencanaMingguPersen: buatMingguKosong(),
      masaPemeliharaan: "",
      pelaksanaanPersen: 0,
      kumulatifPersen: 0,
      rencanaPersen: 0,
      statusCptLambat: "",
    });

    items.forEach((item: any, idxItem: number) => {
      const mingguArr = Array.isArray(item?.mingguPersen)
        ? Array.from(
            { length: Math.max(20, hitungDurasiMingguKontrakOultra29(meta)) },
            (_, i) =>
              bulatkan2DesimalOultra29(Number(item.mingguPersen[i] || 0)),
          )
        : buatMingguKosong();

      const rencanaArr = Array.isArray(item?.rencanaMingguPersen)
        ? Array.from(
            { length: Math.max(20, hitungDurasiMingguKontrakOultra29(meta)) },
            (_, i) =>
              bulatkan2DesimalOultra29(
                Number(item.rencanaMingguPersen[i] || 0),
              ),
          )
        : buatMingguKosong();

      const bobotMingguIni = bulatkan2DesimalOultra29(
        Number(item?.bobotMingguIniPersen ?? mingguArr[slotAktif] ?? 0),
      );
      const bobotMingguLalu = bulatkan2DesimalOultra29(
        Number(item?.bobotMingguLaluPersen ?? 0),
      );
      const bobotKumulatif = bulatkan2DesimalOultra29(
        Number(
          item?.totalBobotKumulatifPersen ?? bobotMingguLalu + bobotMingguIni,
        ),
      );
      const bobotRencana = bulatkan2DesimalOultra29(
        Number(item?.bobotRencanaPersen ?? rencanaArr[slotAktif] ?? 0),
      );

      if (!Array.isArray(item?.mingguPersen) && bobotMingguIni > 0) {
        mingguArr[slotAktif] = bobotMingguIni;
      }
      if (!Array.isArray(item?.rencanaMingguPersen) && bobotRencana > 0) {
        rencanaArr[slotAktif] = bobotRencana;
      }

      const bobotKontrak = bulatkan2DesimalOultra29(
        Number(item?.bobotKontrakPersen ?? item?.nilaiBobotPersen ?? 0),
      );

      outRows.push({
        isHeaderDivisi: false,
        nomorUrutDivisi: item?.nomorUrut || String(idxItem + 1),
        kategoriDivisi: divLabel,
        uraianPekerjaan: String(
          item?.uraianPekerjaan || item?.uraian || item?.namaItem || "",
        ).trim(),
        nilaiBobot: bobotKontrak,
        mingguPersen: mingguArr,
        rencanaMingguPersen: rencanaArr,
        masaPemeliharaan: pemeliharaanDefault,
        pelaksanaanPersen: bobotMingguIni,
        kumulatifPersen: bobotKumulatif,
        rencanaPersen: bobotRencana,
        statusCptLambat: "Sesuai",
      });
    });
  }

  return outRows;
};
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

const adaRencanaMingguan = computed<boolean>(() =>
  rows.value.some(
    (r) =>
      Array.isArray(r.rencanaMingguPersen) &&
      r.rencanaMingguPersen.some((n) => Number(n || 0) > 0),
  ),
);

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

const rekapPelaksanaan = computed(() =>
  bulatkan2DesimalOultra29(
    pelaksanaanPerMinggu.value.reduce((s, v) => s + Number(v || 0), 0),
  ),
);

const totalKumulatif = computed(() =>
  bulatkan2DesimalOultra29(kumulatifPerMinggu.value[slotAktif.value] ?? 0),
);

const rekapRencana = computed(() =>
  bulatkan2DesimalOultra29(
    adaRencanaMingguan.value
      ? (rencanaPerMinggu.value[totalMingguDinamis.value - 1] ?? 0)
      : (rencanaPerMinggu.value[slotAktif.value] ?? 0),
  ),
);

const selisihDeviasi = computed(() =>
  bulatkan2DesimalOultra29(
    (kumulatifPerMinggu.value[slotAktif.value] ?? 0) -
      (rencanaPerMinggu.value[slotAktif.value] ?? 0),
  ),
);

const coordsRencana = computed(() =>
  rencanaPerMinggu.value
    .slice(
      0,
      adaRencanaMingguan.value ? totalMingguDinamis.value : slotAktif.value + 1,
    )
    .map((val, idx) => {
      const pct = Math.min(100, Math.max(0, Number(val || 0)));
      const x = ((idx + 0.5) / Math.max(1, totalMingguDinamis.value)) * 400;
      const y = 160 - (pct / 100) * 160;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    }),
);

const coordsPelaksanaan = computed(() =>
  kumulatifPerMinggu.value.slice(0, slotAktif.value + 1).map((val, idx) => {
    const pct = Math.min(100, Math.max(0, Number(val || 0)));
    const x = ((idx + 0.5) / Math.max(1, totalMingguDinamis.value)) * 400;
    const y = 160 - (pct / 100) * 160;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  }),
);

const pointsRencanaStr = computed(() =>
  coordsRencana.value.map((p) => `${p.x},${p.y}`).join(" "),
);

const pointsPelaksanaanStr = computed(() =>
  coordsPelaksanaan.value.map((p) => `${p.x},${p.y}`).join(" "),
);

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

const draftRencanaSlotOultra29 = ref<Record<number, string>>({});

const parseAngkaInputOultra29 = (raw: string | number): number => {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  const norm = String(raw ?? "")
    .trim()
    .replace(/\s+/g, "")
    .replace(",", ".");
  const n = Number(norm);
  return Number.isFinite(n) ? n : 0;
};

const aturRencanaKumulatifSlotOultra29 = (
  slotIdx0: number,
  nilaiKumulatifBaru: number,
) => {
  const bersih = bulatkan2DesimalOultra29(
    Math.min(100, Math.max(0, parseAngkaInputOultra29(nilaiKumulatifBaru))),
  );
  const kumulatifSebelumnya =
    slotIdx0 > 0 ? Number(rencanaPerMinggu.value[slotIdx0 - 1] || 0) : 0;
  const deltaMingguIni = bulatkan2DesimalOultra29(bersih - kumulatifSebelumnya);

  const itemRows = rows.value.filter((r: any) => !r?.isHeaderDivisi);
  if (itemRows.length === 0) return;

  const firstItem: any = itemRows[0];
  firstItem.rencanaMingguPersen = Array.from(
    { length: totalMingguDinamis.value },
    (_, i) =>
      bulatkan2DesimalOultra29(Number(firstItem.rencanaMingguPersen?.[i] || 0)),
  );
  firstItem.rencanaMingguPersen[slotIdx0] = deltaMingguIni;
  delete draftRencanaSlotOultra29.value[slotIdx0];
};

const tambahBulanKolomOultra29 = (jumlahMinggu = 1) => {
  const target = Math.min(
    156,
    Math.max(4, totalMingguDinamis.value + jumlahMinggu),
  );
  jumlahMingguManualOultra29.value = target;
  batasKolomManualOultra29.value = target;
};

const hapusBulanKolomOultra29 = (jumlahMinggu = 1) => {
  const target = Math.max(4, totalMingguDinamis.value - jumlahMinggu);
  jumlahMingguManualOultra29.value = target;
  batasKolomManualOultra29.value = target;
};

const tabelKurvaBoxRefOultra29 = ref<HTMLElement | null>(null);
const tinggiTabelKurvaPxOultra29 = ref<number>(120);
let observerTabelKurvaOultra29: ResizeObserver | null = null;

const skalaKurvaTicksOultra29 = computed<number[]>(() => {
  if (tinggiTabelKurvaPxOultra29.value < 150) {
    return [0, 50, 100];
  }
  return [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
});

const segmenSkalaKurvaOultra29 = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10];

onMounted(() => {
  if (typeof ResizeObserver !== "undefined" && tabelKurvaBoxRefOultra29.value) {
    tinggiTabelKurvaPxOultra29.value =
      tabelKurvaBoxRefOultra29.value.clientHeight || 120;
    observerTabelKurvaOultra29 = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const h = Math.round(entry.contentRect.height);
        if (h > 0) tinggiTabelKurvaPxOultra29.value = h;
      }
    });
    observerTabelKurvaOultra29.observe(tabelKurvaBoxRefOultra29.value);
  }
});

onBeforeUnmount(() => {
  if (observerTabelKurvaOultra29) {
    observerTabelKurvaOultra29.disconnect();
    observerTabelKurvaOultra29 = null;
  }
});
</script>
<template>
  <div
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="border-0 bg-white/95 p-2 text-xs text-slate-900 space-y-1"
  >
    <div
      class="flex items-center justify-end gap-3 text-[11px] font-medium text-slate-800"
    >
      <button
        type="button"
        @click="tambahBulanKolomOultra29(1)"
        class="hover:underline cursor-pointer bg-transparent border-0 p-0 text-slate-900"
      >
        + Kolom
      </button>
      <button
        type="button"
        @click="hapusBulanKolomOultra29(1)"
        class="hover:underline cursor-pointer bg-transparent border-0 p-0 text-slate-900"
      >
        Hapus
      </button>
    </div>

    <div
      :data-dev-id="DEVELOPER_ID_OULTRA29"
      class="overflow-x-auto rounded-xl bg-slate-50/70 border-y border-slate-200/80 px-3 py-2.5 text-[11px] tabular-nums"
    >
      <div class="flex items-stretch gap-3 min-w-max">
        <div
          class="flex items-center px-3 py-2 rounded-lg bg-white/90 border-b border-slate-200/80 shrink-0"
        >
          <span class="font-semibold tracking-wide text-slate-800 uppercase"
            >RENCANA</span
          >
        </div>

        <div class="flex items-stretch gap-2.5">
          <div
            v-for="(bln, bIdx) in bulanHeaderDinamis"
            :key="bln.key"
            class="flex flex-col rounded-lg bg-white/80 px-2.5 py-1.5 border-b border-slate-200/70"
          >
            <div
              class="text-[10px] font-semibold tracking-wider text-slate-500 uppercase pb-1 mb-1.5 border-b border-slate-200/80 text-center"
            >
              BULAN {{ romawiBulan[bIdx] || bIdx + 1 }}
            </div>

            <div class="flex items-center gap-1.5">
              <div
                v-for="mIdx in bln.colspan"
                :key="bln.key + '-w-' + mIdx"
                class="flex flex-col items-center gap-1 min-w-[68px]"
              >
                <span class="text-[10px] font-medium text-slate-500">
                  {{ mingguRomawi[mIdx - 1] }}
                </span>
                <input
                  :value="
                    draftRencanaSlotOultra29[bln.startIdx + mIdx - 1] !==
                    undefined
                      ? draftRencanaSlotOultra29[bln.startIdx + mIdx - 1]
                      : Number(
                          rencanaPerMinggu[bln.startIdx + mIdx - 1] || 0,
                        ).toFixed(2)
                  "
                  @input="
                    (e: Event) => {
                      draftRencanaSlotOultra29[bln.startIdx + mIdx - 1] = (
                        e.target as HTMLInputElement
                      ).value;
                    }
                  "
                  @change="
                    (e: Event) =>
                      aturRencanaKumulatifSlotOultra29(
                        bln.startIdx + mIdx - 1,
                        parseAngkaInputOultra29(
                          (e.target as HTMLInputElement).value,
                        ),
                      )
                  "
                  @blur="
                    (e: Event) =>
                      aturRencanaKumulatifSlotOultra29(
                        bln.startIdx + mIdx - 1,
                        parseAngkaInputOultra29(
                          (e.target as HTMLInputElement).value,
                        ),
                      )
                  "
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  :title="'Rencana minggu ke-' + (bln.startIdx + mIdx)"
                  class="w-full rounded-lg bg-white px-2 py-1 text-right text-[11px] font-medium text-slate-900 ring-1 ring-slate-200/90 transition hover:ring-slate-300 focus:bg-blue-50/40 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
