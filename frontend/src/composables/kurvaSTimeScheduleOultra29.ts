import { computed, type ComputedRef } from "vue";

// Developer ID: Oultra29 | Helper kalkulasi rekap progres & koordinat kurva-S Time Schedule
export function useKurvaSTimeScheduleOultra29(params: {
  bulatkan2DesimalOultra29: (val: number) => number;
  pelaksanaanPerMinggu: ComputedRef<number[]>;
  kumulatifPerMinggu: ComputedRef<number[]>;
  rencanaPerMinggu: ComputedRef<number[]>;
  adaRencanaMingguan: ComputedRef<boolean>;
  totalMingguDinamis: ComputedRef<number>;
  slotAktif: ComputedRef<number>;
}) {
  const {
    bulatkan2DesimalOultra29,
    pelaksanaanPerMinggu,
    kumulatifPerMinggu,
    rencanaPerMinggu,
    adaRencanaMingguan,
    totalMingguDinamis,
    slotAktif,
  } = params;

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

  return {
    rekapPelaksanaan,
    totalKumulatif,
    rekapRencana,
    selisihDeviasi,
    coordsRencana,
    coordsPelaksanaan,
    pointsRencanaStr,
    pointsPelaksanaanStr,
  };
}
