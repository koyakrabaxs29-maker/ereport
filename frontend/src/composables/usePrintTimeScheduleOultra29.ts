// File: frontend/src/composables/usePrintTimeScheduleOultra29.ts
// Developer ID: Oultra29 | Logika Kalkulasi & Koordinat Kurva-S PrintTimeScheduleOultra29
import { computed, type Ref } from "vue";
import { bulatkan2DesimalOultra29 } from "../components/laporan/laporanSharedOultra29";

const ROMAWI_BULAN_PRINT_OULTRA29 = [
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

export function usePrintTimeScheduleOultra29(
  dataTimeSchedule: Ref<any>,
) {
  const rowsData = computed<any[]>(() =>
    Array.isArray(dataTimeSchedule.value?.rows)
      ? dataTimeSchedule.value.rows
      : [],
  );

  const itemRowsData = computed<any[]>(() =>
    rowsData.value.filter((r) => !r?.isHeaderDivisi),
  );

  const nomorBarisItem = (idx: number): string => {
    let hit = 0;
    for (let i = 0; i <= idx; i++) {
      const item = rowsData.value[i];
      if (item?.isHeaderDivisi) {
        hit = 0;
      } else {
        hit += 1;
        if (i === idx) {
          return String(item?.nomorUrutDivisi || hit);
        }
      }
    }
    return String(idx + 1);
  };

  const totalMingguPrint = computed<number>(() => {
    const src = dataTimeSchedule.value;
    const dariForm = Number(src?.totalMingguDinamis || 0);
    if (dariForm >= 4) return Math.min(156, dariForm);
    const dariRencana = Array.isArray(src?.rencanaPerMinggu)
      ? src.rencanaPerMinggu.length
      : 0;
    if (dariRencana >= 4) return Math.min(156, dariRencana);
    const dariPelaksanaan = Array.isArray(src?.pelaksanaanPerMinggu)
      ? src.pelaksanaanPerMinggu.length
      : 0;
    return Math.max(4, Math.min(156, dariPelaksanaan || 20));
  });

  const slotAktif = computed<number>(() => {
    const src = dataTimeSchedule.value;
    if (typeof src?.slotAktif === "number") {
      return Math.min(
        Math.max(0, totalMingguPrint.value - 1),
        Math.max(0, src.slotAktif),
      );
    }
    let maxIdx = 0;
    for (const r of itemRowsData.value) {
      (r?.mingguPersen || []).forEach((v: any, idx: number) => {
        if (Number(v || 0) > 0 && idx > maxIdx) maxIdx = idx;
      });
    }
    return maxIdx;
  });

  const pelaksanaanPerMinggu = computed<number[]>(() => {
    const src = dataTimeSchedule.value;
    if (Array.isArray(src?.pelaksanaanPerMinggu)) {
      return src.pelaksanaanPerMinggu.map((v: any) =>
        bulatkan2DesimalOultra29(Number(v || 0)),
      );
    }
    return Array.from({ length: totalMingguPrint.value }, (_, mIdx) =>
      bulatkan2DesimalOultra29(
        itemRowsData.value.reduce(
          (acc, r) => acc + Number(r?.mingguPersen?.[mIdx] || 0),
          0,
        ),
      ),
    );
  });

  const kumulatifPerMinggu = computed<number[]>(() => {
    const src = dataTimeSchedule.value;
    if (Array.isArray(src?.kumulatifPerMinggu)) {
      return src.kumulatifPerMinggu.map((v: any, idx: number) =>
        idx <= slotAktif.value ? bulatkan2DesimalOultra29(Number(v || 0)) : 0,
      );
    }
    let jalan = 0;
    return pelaksanaanPerMinggu.value.map((val, idx) => {
      jalan = bulatkan2DesimalOultra29(jalan + Number(val || 0));
      return idx <= slotAktif.value ? jalan : 0;
    });
  });

  const totalBobotPrint = computed<number>(() => {
    const src = dataTimeSchedule.value;
    if (typeof src?.totalBobot === "number") {
      return bulatkan2DesimalOultra29(Number(src.totalBobot || 0));
    }
    return bulatkan2DesimalOultra29(
      itemRowsData.value.reduce((acc, r) => acc + Number(r?.nilaiBobot || 0), 0),
    );
  });

  const bulanHeaderPrint = computed(() => {
    const jumlahBulan = Math.max(1, Math.ceil(totalMingguPrint.value / 4));
    return Array.from({ length: jumlahBulan }, (_, bIdx) => {
      const sisaMinggu = totalMingguPrint.value - bIdx * 4;
      const span = Math.max(1, Math.min(4, sisaMinggu));
      return {
        key: `p-bln-${bIdx + 1}`,
        label: `BULAN ${ROMAWI_BULAN_PRINT_OULTRA29[bIdx] || bIdx + 1}`,
        colspan: span,
      };
    });
  });

  const totalSlotPrint = computed<number>(() => totalMingguPrint.value);

  const adaRencanaMingguan = computed<boolean>(() => {
    const src = dataTimeSchedule.value;
    return (
      (Array.isArray(src?.rencanaPerMinggu) &&
        src.rencanaPerMinggu.some((n: any) => Number(n || 0) > 0)) ||
      itemRowsData.value.some(
        (r) =>
          Array.isArray(r?.rencanaMingguPersen) &&
          r.rencanaMingguPersen.some((n: any) => Number(n || 0) > 0),
      )
    );
  });

  const rencanaPerMinggu = computed<number[]>(() => {
    const src = dataTimeSchedule.value;
    const len = totalSlotPrint.value;
    if (
      Array.isArray(src?.rencanaPerMinggu) &&
      src.rencanaPerMinggu.length > 0
    ) {
      return Array.from({ length: len }, (_, idx) => {
        const rawVal = Number(src.rencanaPerMinggu[idx] ?? 0);
        return adaRencanaMingguan.value || idx <= slotAktif.value
          ? bulatkan2DesimalOultra29(rawVal)
          : 0;
      });
    }
    const recItem = bulatkan2DesimalOultra29(
      itemRowsData.value.reduce((s, r) => s + Number(r?.rencanaPersen || 0), 0),
    );
    return Array.from({ length: len }, (_, idx) =>
      idx <= slotAktif.value ? recItem : 0,
    );
  });

  const deviasiPerMinggu = computed<number[]>(() =>
    Array.from({ length: totalMingguPrint.value }, (_, idx) =>
      idx <= slotAktif.value
        ? bulatkan2DesimalOultra29(
            (kumulatifPerMinggu.value[idx] || 0) -
              (rencanaPerMinggu.value[idx] || 0),
          )
        : 0,
    ),
  );

  const totalPelaksanaanAkhir = computed(() =>
    bulatkan2DesimalOultra29(
      pelaksanaanPerMinggu.value.reduce((acc, v) => acc + Number(v || 0), 0),
    ),
  );

  const totalKumulatifAkhir = computed(() =>
    bulatkan2DesimalOultra29(kumulatifPerMinggu.value[slotAktif.value] ?? 0),
  );

  const totalRencanaAkhir = computed(() =>
    bulatkan2DesimalOultra29(
      adaRencanaMingguan.value
        ? (rencanaPerMinggu.value[totalMingguPrint.value - 1] ?? 0)
        : (rencanaPerMinggu.value[slotAktif.value] ?? 0),
    ),
  );

  const totalDeviasiAkhir = computed(() =>
    bulatkan2DesimalOultra29(
      (kumulatifPerMinggu.value[slotAktif.value] ?? 0) -
        (rencanaPerMinggu.value[slotAktif.value] ?? 0),
    ),
  );

  const coordsRencana = computed(() =>
    rencanaPerMinggu.value
      .slice(
        0,
        adaRencanaMingguan.value
          ? totalMingguPrint.value
          : slotAktif.value + 1,
      )
      .map((val, idx) => {
        const pct = Math.min(100, Math.max(0, Number(val || 0)));
        const x = ((idx + 0.5) / Math.max(1, totalMingguPrint.value)) * 400;
        const y = 160 - (pct / 100) * 160;
        return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
      }),
  );

  const coordsPelaksanaan = computed(() =>
    kumulatifPerMinggu.value
      .slice(0, slotAktif.value + 1)
      .map((val, idx) => {
        const pct = Math.min(100, Math.max(0, Number(val || 0)));
        const x = ((idx + 0.5) / Math.max(1, totalMingguPrint.value)) * 400;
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

  return {
    rowsData,
    itemRowsData,
    nomorBarisItem,
    slotAktif,
    pelaksanaanPerMinggu,
    kumulatifPerMinggu,
    totalBobotPrint,
    totalMingguPrint,
    bulanHeaderPrint,
    totalSlotPrint,
    adaRencanaMingguan,
    rencanaPerMinggu,
    deviasiPerMinggu,
    totalPelaksanaanAkhir,
    totalKumulatifAkhir,
    totalRencanaAkhir,
    totalDeviasiAkhir,
    coordsRencana,
    coordsPelaksanaan,
    pointsRencanaStr,
    pointsPelaksanaanStr,
  };
}
