/**
 * File: frontend/src/composables/useTimeScheduleKontrolOultra29.ts
 * Developer ID: Oultra29 | Kontrol slot rencana, jumlah minggu & observer kurva-S Time Schedule
 */
import { computed, onBeforeUnmount, onMounted, ref, type Ref } from "vue";
const bulatkan2DesimalOultra29 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export function useTimeScheduleKontrolOultra29(params: {
  rows: Ref<any[]>;
  rencanaPerMinggu: Ref<number[]>;
  totalMingguDinamis: Ref<number>;
  jumlahMingguManualOultra29: Ref<number | null>;
  batasKolomManualOultra29: Ref<number | null>;
}) {
  const {
    rows,
    rencanaPerMinggu,
    totalMingguDinamis,
    jumlahMingguManualOultra29,
    batasKolomManualOultra29,
  } = params;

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

  return {
    draftRencanaSlotOultra29,
    parseAngkaInputOultra29,
    aturRencanaKumulatifSlotOultra29,
    tambahBulanKolomOultra29,
    hapusBulanKolomOultra29,
    tabelKurvaBoxRefOultra29,
    tinggiTabelKurvaPxOultra29,
    skalaKurvaTicksOultra29,
  };
}
