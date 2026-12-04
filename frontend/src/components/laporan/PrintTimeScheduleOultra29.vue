<!-- File: frontend/src/components/laporan/PrintTimeScheduleOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import {  ref, computed , onMounted, onBeforeUnmount, watch } from "vue";
import {
  bulatkan2DesimalOultra29,
  DEVELOPER_ID_OULTRA29,
  formatAngkaOultra29,
} from "./laporanSharedOultra29";

const props = defineProps<{
  form: {
    nomorLaporan: string;
    namaPaket: string;
    lokasiKegiatan: string;
  };
  infoBidangAktif: {
    kepalaBidang: string;
    nipKabid: string;
  };
  namaPelapor: string;
  metadataKontrak?: any;
  dataTimeSchedule?: any;
  statusVerifikasi?: string;
}>();

const rowsData = computed<any[]>(() =>
  Array.isArray(props.dataTimeSchedule?.rows) ? props.dataTimeSchedule.rows : [],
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

const slotAktif = computed<number>(() => {
  if (typeof props.dataTimeSchedule?.slotAktif === "number") {
    return Math.min(Math.max(0, totalMingguPrint.value - 1), Math.max(0, props.dataTimeSchedule.slotAktif));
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
  if (Array.isArray(props.dataTimeSchedule?.pelaksanaanPerMinggu)) {
    return props.dataTimeSchedule.pelaksanaanPerMinggu.map((v: any) =>
      bulatkan2DesimalOultra29(Number(v || 0)),
    );
  }
  return Array.from({ length: totalMingguPrint.value }, (_, mIdx) =>
    bulatkan2DesimalOultra29(
      itemRowsData.value.reduce((acc, r) => acc + Number(r?.mingguPersen?.[mIdx] || 0), 0),
    ),
  );
});

const kumulatifPerMinggu = computed<number[]>(() => {
  if (Array.isArray(props.dataTimeSchedule?.kumulatifPerMinggu)) {
    return props.dataTimeSchedule.kumulatifPerMinggu.map((v: any, idx: number) =>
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
  if (typeof props.dataTimeSchedule?.totalBobot === "number") {
    return bulatkan2DesimalOultra29(Number(props.dataTimeSchedule.totalBobot || 0));
  }
  return bulatkan2DesimalOultra29(
    itemRowsData.value.reduce((acc, r) => acc + Number(r?.nilaiBobot || 0), 0),
  );
});

const romawiBulanPrint = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"] as const;
const mingguRomawiPrint = ["I", "II", "III", "IV"] as const;

const totalMingguPrint = computed<number>(() => {
  const dariForm = Number(props.dataTimeSchedule?.totalMingguDinamis || 0);
  if (dariForm >= 4) return Math.min(156, dariForm);
  const dariRencana = Array.isArray(props.dataTimeSchedule?.rencanaPerMinggu)
    ? props.dataTimeSchedule.rencanaPerMinggu.length
    : 0;
  if (dariRencana >= 4) return Math.min(156, dariRencana);
  const dariPelaksanaan = Array.isArray(props.dataTimeSchedule?.pelaksanaanPerMinggu)
    ? props.dataTimeSchedule.pelaksanaanPerMinggu.length
    : 0;
  return Math.max(4, Math.min(156, dariPelaksanaan || 20));
});

const bulanHeaderPrint = computed(() => {
  const jumlahBulan = Math.max(1, Math.ceil(totalMingguPrint.value / 4));
  return Array.from({ length: jumlahBulan }, (_, bIdx) => {
    const sisaMinggu = totalMingguPrint.value - bIdx * 4;
    const span = Math.max(1, Math.min(4, sisaMinggu));
    return {
      key: `p-bln-${bIdx + 1}`,
      label: `BULAN ${romawiBulanPrint[bIdx] || (bIdx + 1)}`,
      colspan: span,
    };
  });
});

const totalSlotPrint = computed<number>(() => totalMingguPrint.value);

const adaRencanaMingguan = computed<boolean>(() =>
  (Array.isArray(props.dataTimeSchedule?.rencanaPerMinggu) &&
    props.dataTimeSchedule.rencanaPerMinggu.some((n: any) => Number(n || 0) > 0)) ||
  itemRowsData.value.some(
    (r) =>
      Array.isArray(r?.rencanaMingguPersen) &&
      r.rencanaMingguPersen.some((n: any) => Number(n || 0) > 0),
  ),
);

const rencanaPerMinggu = computed<number[]>(() => {
  const len = totalSlotPrint.value;
  if (Array.isArray(props.dataTimeSchedule?.rencanaPerMinggu) && props.dataTimeSchedule.rencanaPerMinggu.length > 0) {
    return Array.from({ length: len }, (_, idx) => {
      const rawVal = Number(props.dataTimeSchedule.rencanaPerMinggu[idx] ?? 0);
      return adaRencanaMingguan.value || idx <= slotAktif.value
        ? bulatkan2DesimalOultra29(rawVal)
        : 0;
    });
  }
  const recItem = bulatkan2DesimalOultra29(
    itemRowsData.value.reduce((s, r) => s + Number(r?.rencanaPersen || 0), 0),
  );
  return Array.from({ length: len }, (_, idx) => (idx <= slotAktif.value ? recItem : 0));
});

const deviasiPerMinggu = computed<number[]>(() =>
  Array.from({ length: totalMingguPrint.value }, (_, idx) =>
    idx <= slotAktif.value
      ? bulatkan2DesimalOultra29(
          (kumulatifPerMinggu.value[idx] || 0) - (rencanaPerMinggu.value[idx] || 0),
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
    .slice(0, adaRencanaMingguan.value ? totalMingguPrint.value : slotAktif.value + 1)
    .map((val, idx) => {
      const pct = Math.min(100, Math.max(0, Number(val || 0)));
      const x = ((idx + 0.5) / Math.max(1, totalMingguPrint.value)) * 400;
      const y = 160 - (pct / 100) * 160;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    }),
);

const coordsPelaksanaan = computed(() =>
  kumulatifPerMinggu.value.slice(0, slotAktif.value + 1).map((val, idx) => {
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

const grafikBoxRefOultra29 = ref<HTMLElement | null>(null);
const tinggiGrafikPxOultra29 = ref<number>(160);
const overlayKurvaStyleOultra29 = ref<Record<string, string>>({
  left: "0px",
  width: "100%",
  height: "140px",
});
let observerGrafikOultra29: ResizeObserver | null = null;

const hitungUlangPosisiKurvaOultra29 = () => {
  const tbodyEl = grafikBoxRefOultra29.value;
  if (!tbodyEl) return;

  const tbodyRect = tbodyEl.getBoundingClientRect();
  const tinggiTbody = Math.max(80, Math.round(tbodyEl.clientHeight || tbodyRect.height || 140));
  tinggiGrafikPxOultra29.value = tinggiTbody;

  const tableEl = tbodyEl.closest("table");
  const weekHeaders = tableEl
    ? Array.from(tableEl.querySelectorAll<HTMLElement>("thead th[data-week-col='1']"))
    : [];

  if (weekHeaders.length > 0 && tbodyRect.width > 0) {
    const firstRect = weekHeaders[0].getBoundingClientRect();
    const lastRect = weekHeaders[weekHeaders.length - 1].getBoundingClientRect();
    const leftPx = Math.max(0, firstRect.left - tbodyRect.left);
    const rightPx = Math.min(tbodyRect.width, lastRect.right - tbodyRect.left);
    const widthPx = Math.max(24, rightPx - leftPx);

    overlayKurvaStyleOultra29.value = {
      left: `${leftPx.toFixed(1)}px`,
      width: `${widthPx.toFixed(1)}px`,
      height: `${tinggiTbody}px`,
    };
  } else {
    overlayKurvaStyleOultra29.value = {
      left: "0px",
      width: "100%",
      height: `${tinggiTbody}px`,
    };
  }
};

const skalaTicksOultra29 = computed<number[]>(() => {
  const tinggi = tinggiGrafikPxOultra29.value;
  const barisSedikit = rowsData.value.length <= 6;
  if (tinggi < 150 || barisSedikit) {
    return [0, 50, 100];
  }
  return [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
});

const segmenPapanCaturOultra29 = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10];

watch(
  () => [rowsData.value.length, totalMingguPrint.value],
  () => {
    requestAnimationFrame(() => hitungUlangPosisiKurvaOultra29());
  },
);

onMounted(() => {
  requestAnimationFrame(() => hitungUlangPosisiKurvaOultra29());
  window.addEventListener("resize", hitungUlangPosisiKurvaOultra29);
  if (typeof ResizeObserver !== "undefined" && grafikBoxRefOultra29.value) {
    observerGrafikOultra29 = new ResizeObserver(() => {
      hitungUlangPosisiKurvaOultra29();
    });
    observerGrafikOultra29.observe(grafikBoxRefOultra29.value);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", hitungUlangPosisiKurvaOultra29);
  if (observerGrafikOultra29) {
    observerGrafikOultra29.disconnect();
    observerGrafikOultra29 = null;
  }
});
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="space-y-2 text-xs text-slate-900">
    <div
      class="text-center font-extrabold uppercase text-sm border-0 print:border-t print:border-slate-900 pt-2"
    >
      TIME SCHEDULE
    </div>
    <div class="grid grid-cols-12 gap-2 text-[10px]">
      <div class="col-span-12 space-y-0.5">
        <div>
          <span class="font-bold inline-block w-24">KEGIATAN</span>:
          {{ metadataKontrak?.namaPekerjaan || dataTimeSchedule?.kegiatan || form.namaPaket || form.lokasiKegiatan || "-" }}
        </div>
        <div>
          <span class="font-bold inline-block w-24">PEKERJAAN</span>:
          {{ dataTimeSchedule?.pekerjaan || form.namaPaket || "-" }}
        </div>
      </div>
    </div>

    <div class="border-0 print:border print:border-slate-900">
      <table class="w-full table-fixed border-collapse text-[9px]">
        <thead class="text-center font-bold uppercase bg-slate-100/90 text-slate-700 print:bg-transparent print:text-slate-900">
          <tr>
            <th rowspan="3" class="border-0 print:border print:border-slate-900 p-1 w-7">NO</th>
            <th rowspan="3" class="border-0 print:border print:border-slate-900 p-1 w-52 text-left">
              URAIAN PEKERJAAN
            </th>
            <th rowspan="3" class="border-0 print:border print:border-slate-900 p-1 w-12">
              NILAI BOBOT
            </th>
            <th :colspan="totalMingguPrint" class="border-0 print:border print:border-slate-900 p-0.5 text-blue-950 print:text-slate-900">
              NOMOR SPK: {{ metadataKontrak?.nomorSpkKontrak || dataTimeSchedule?.nomorSpk || "-" }}
            </th>
            <th rowspan="3" class="border-0 print:border print:border-slate-900 p-1 w-20">
              MASA PEMELIHARAAN
            </th>
            <th rowspan="3" class="border-0 print:border print:border-slate-900 p-1 w-11">%</th>
          </tr>
          <tr class="bg-slate-100/80 print:bg-transparent">
            <th
              v-for="bln in bulanHeaderPrint"
              :key="bln.key"
              :colspan="bln.colspan"
              class="border-0 print:border print:border-slate-900 p-0.5"
            >
              {{ bln.label }}
            </th>
          </tr>
          <tr class="bg-slate-100/60 print:bg-transparent">
            <template v-for="bln in bulanHeaderPrint" :key="bln.key + '-m'">
              <th
                v-for="mIdx in bln.colspan"
                :key="bln.key + '-w-' + mIdx"
                data-week-col="1"
                class="border-0 print:border print:border-slate-900 p-0.5"
              >
                {{ mingguRomawiPrint[mIdx - 1] }}
              </th>
            </template>
          </tr>
        </thead>
        <tbody ref="grafikBoxRefOultra29" :data-dev-id="DEVELOPER_ID_OULTRA29" class="relative divide-y divide-slate-100 print:divide-none">
          <tr aria-hidden="true" class="pointer-events-none h-0">
            <td :colspan="totalMingguPrint + 5" class="p-0 border-0">
              <div class="relative w-full h-0 overflow-visible">
                <div
                  class="absolute top-0 overflow-hidden pointer-events-none z-10"
                  :style="overlayKurvaStyleOultra29"
                >
                  <svg viewBox="0 0 400 160" preserveAspectRatio="none" class="w-full h-full block">
                    <polyline
                      v-if="pointsRencanaStr"
                      :points="pointsRencanaStr"
                      fill="none"
                      stroke="#1d4ed8"
                      stroke-width="2"
                      stroke-dasharray="5 3"
                    />
                    <polygon
                      v-for="(pt, idx) in coordsRencana"
                      :key="'pt-r-' + idx"
                      :points="`${pt.x},${pt.y - 3.5} ${pt.x + 3.5},${pt.y} ${pt.x},${pt.y + 3.5} ${pt.x - 3.5},${pt.y}`"
                      fill="#1d4ed8"
                    />
                    <polyline
                      v-if="pointsPelaksanaanStr"
                      :points="pointsPelaksanaanStr"
                      fill="none"
                      stroke="#dc2626"
                      stroke-width="2"
                    />
                    <rect
                      v-for="(pt, idx) in coordsPelaksanaan"
                      :key="'pt-p-' + idx"
                      :x="pt.x - 3"
                      :y="pt.y - 3"
                      width="6"
                      height="6"
                      fill="#dc2626"
                    />
                  </svg>
                </div>
              </div>
            </td>
          </tr>
          <template v-for="(r, idx) in rowsData" :key="r.id || idx">
          <tr v-if="r.isHeaderDivisi" class="bg-slate-100/80 font-extrabold text-blue-950 print:bg-transparent print:text-slate-900">
              <td :colspan="totalMingguPrint + 3" class="border-0 print:border print:border-slate-900 px-1.5 py-0.5 text-left uppercase">
                {{ r.uraianPekerjaan }}
              </td>
              <td
                v-if="idx === 0"
                :rowspan="Math.max(rowsData.length, 1)"
                class="border-0 print:border print:border-slate-900 p-1 text-center align-top font-normal text-slate-900"
              >
                {{ dataTimeSchedule?.masaPemeliharaanDefault || "180 Hari Kalender" }}
              </td>
              <td
                v-if="idx === 0"
                :rowspan="Math.max(rowsData.length, 1)"
                class="border-0 print:border print:border-slate-900 p-0.5 text-right tabular-nums align-top font-normal text-slate-900"
              >
                
              </td>
            </tr>
            <tr v-else class="odd:bg-white even:bg-slate-50/50 print:bg-transparent">
              <td class="border-0 print:border print:border-slate-900 p-0.5 text-center tabular-nums align-top">
                {{ nomorBarisItem(idx) }}
              </td>
              <td class="border-0 print:border print:border-slate-900 p-0.5 break-words whitespace-normal leading-tight align-top">
                {{ r.uraianPekerjaan || "-" }}
              </td>
              <td class="border-0 print:border print:border-slate-900 p-0.5 text-right tabular-nums align-top">
                {{ formatAngkaOultra29(Number(r.nilaiBobot || 0), 2) }}
              </td>
              <td
                v-for="slotIdx in totalMingguPrint"
                :key="slotIdx"
                class="border-0 print:border print:border-slate-900 p-0.5 text-center tabular-nums align-top"
              >
                {{
                  Number(r.mingguPersen?.[slotIdx - 1] || 0) > 0
                    ? formatAngkaOultra29(Number(r.mingguPersen[slotIdx - 1]), 2)
                    : ""
                }}
              </td>
              <td
                v-if="idx === 0"
                :rowspan="Math.max(rowsData.length, 1)"
                class="border-0 print:border print:border-slate-900 p-1 text-center align-top"
              >
                {{
                  r.masaPemeliharaan ||
                  dataTimeSchedule?.masaPemeliharaanDefault ||
                  "180 Hari Kalender"
                }}
              </td>
              <td
                v-if="idx === 0"
                :rowspan="Math.max(rowsData.length, 1)"
                class="border-0 print:border print:border-slate-900 p-0.5 text-right tabular-nums align-top"
              >
                
              </td>
            </tr>
          </template>
        </tbody>
        <tfoot class="bg-slate-100/80 print:bg-transparent tabular-nums">
          <tr class="bg-slate-100/90 print:bg-transparent font-extrabold text-blue-950 print:text-slate-900">
            <td colspan="2" class="border-0 print:border print:border-slate-900 px-1.5 py-0.5 text-right uppercase">
              Total Bobot
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right tabular-nums">
              
            </td>
            <td v-for="mIdx in totalMingguPrint" :key="'tb-p-' + mIdx" class="border-0 print:border print:border-slate-900 px-0.5 py-0.5"></td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-center"></td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right tabular-nums">
              
            </td>
          </tr>
          <tr>
            <td colspan="2" class="border-0 print:border print:border-slate-900 px-1.5 py-0.5 font-semibold">
              Pelaksanaan
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-semibold"></td>
            <td v-for="mIdx in totalMingguPrint" :key="'p-' + mIdx" class="border-0 print:border print:border-slate-900 px-0.5 py-0.5 text-center text-[8px]">
              {{ pelaksanaanPerMinggu[mIdx - 1] > 0 ? formatAngkaOultra29(pelaksanaanPerMinggu[mIdx - 1], 2) : "" }}
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-center"></td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-bold"></td>
          </tr>
          <tr>
            <td colspan="2" class="border-0 print:border print:border-slate-900 px-1.5 py-0.5 font-semibold">
              Kumulatif
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-semibold"></td>
            <td v-for="mIdx in totalMingguPrint" :key="'k-' + mIdx" class="border-0 print:border print:border-slate-900 px-0.5 py-0.5 text-center text-[8px]">
              {{ (mIdx - 1) <= slotAktif && kumulatifPerMinggu[mIdx - 1] > 0 ? formatAngkaOultra29(kumulatifPerMinggu[mIdx - 1], 2) : "" }}
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-center"></td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-bold"></td>
          </tr>
          <tr>
            <td colspan="2" class="border-0 print:border print:border-slate-900 px-1.5 py-0.5 font-semibold">
              Rencana
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-semibold"></td>
            <td v-for="mIdx in totalMingguPrint" :key="'r-' + mIdx" class="border-0 print:border print:border-slate-900 px-0.5 py-0.5 text-center text-[8px]">
              {{ rencanaPerMinggu[mIdx - 1] > 0 ? formatAngkaOultra29(rencanaPerMinggu[mIdx - 1], 2) : "" }}
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-center"></td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-bold"></td>
          </tr>
          <tr>
            <td colspan="2" class="border-0 print:border print:border-slate-900 px-1.5 py-0.5 font-semibold">
              Cpt/Lambat
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-semibold"></td>
            <td v-for="mIdx in totalMingguPrint" :key="'d-' + mIdx" class="border-0 print:border print:border-slate-900 px-0.5 py-0.5 text-center text-[8px]">
              {{
                (mIdx - 1) <= slotAktif && deviasiPerMinggu[mIdx - 1] !== 0
                  ? (deviasiPerMinggu[mIdx - 1] > 0 ? "+ " : "- ") + formatAngkaOultra29(Math.abs(deviasiPerMinggu[mIdx - 1]), 2)
                  : ""
              }}
            </td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-center"></td>
            <td class="border-0 print:border print:border-slate-900 px-1 py-0.5 text-right font-bold"></td>
          </tr>

        </tfoot>
      </table>

        <div class="pt-6 space-y-4 avoid-page-break">
      <div
        v-if="statusVerifikasi"
        class="mx-auto flex flex-wrap items-center justify-center gap-2 rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-700 print:bg-white"
      >
        <span class="font-semibold">Status TTE:</span>
        <span class="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
          Penyedia: {{ ["TERKIRIM", "DITINJAU_PPTK", "DISETUJUI_PPK"].includes(String(statusVerifikasi).toUpperCase()) ? "TTE Penyedia -> Konsultan Pengawas" : String(statusVerifikasi).toUpperCase() === "PERLU_PERBAIKAN" ? "Perlu Revisi Penyedia Jasa" : "Draft / Menunggu TTE Penyedia" }}
        </span>
        <span class="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 font-medium text-sky-900">
          Konsultan: {{ ["DITINJAU_PPTK", "DISETUJUI_PPK"].includes(String(statusVerifikasi).toUpperCase()) ? "Diperiksa, Diverifikasi & TTE Konsultan" : String(statusVerifikasi).toUpperCase() === "TERKIRIM" ? "Antrean Periksa, Verifikasi & TTE Konsultan" : "Menunggu TTE Penyedia Jasa" }}
        </span>
        <span class="rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
          Pejabat Tujuan (PPK): {{ String(statusVerifikasi).toUpperCase() === "DISETUJUI_PPK" ? "TTE & Pengesahan Selesai" : ["DITINJAU_PPTK"].includes(String(statusVerifikasi).toUpperCase()) ? "Diteruskan Setelah TTE Konsultan" : "Menunggu Verifikasi & TTE Konsultan" }}
        </span>
      </div>
      <div class="grid grid-cols-3 gap-6 text-center text-[10px] avoid-page-break">
      <div class="space-y-12">
        <div>
          <p>Diketahui Oleh,</p>
          <p class="font-bold uppercase">PEJABAT PEMBUAT KOMITMEN</p>
        </div>
        <div>
          <p class="font-bold underline">
            {{ metadataKontrak?.namaPpk || dataTimeSchedule?.namaPpk || infoBidangAktif.kepalaBidang || "Nama Lengkap" }}
          </p>
          <p>NIP. {{ metadataKontrak?.nipPpk || dataTimeSchedule?.nipPpk || infoBidangAktif.nipKabid || "-" }}</p>
        </div>
      </div>

      <div class="space-y-12">
        <div>
          <p>Disetujui Oleh,</p>
          <p class="font-bold uppercase">CV/PT (KONSULTAN PENGAWAS)</p>
        </div>
        <div>
          <p class="font-bold underline">
            {{ metadataKontrak?.namaDirekturKonsultan || dataTimeSchedule?.namaKonsultan || "Nama Lengkap" }}
          </p>
          <p>Direktur</p>
        </div>
      </div>

      <div class="space-y-12">
        <div>
          <p>Dibuat Oleh,</p>
          <p class="font-bold uppercase">CV/PT (PENYEDIA JASA)</p>
        </div>
        <div>
          <p class="font-bold underline">
            {{ metadataKontrak?.namaDirekturPenyedia || dataTimeSchedule?.namaPenyedia || namaPelapor || "Nama Lengkap" }}
          </p>
          <p>Direktur</p>
        </div>
      </div>
      </div>
    </div>
  </div>
</div>
</template>