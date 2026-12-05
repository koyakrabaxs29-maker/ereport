// File: frontend/src/composables/useRabItemTableOultra29.ts
// Developer ID: Oultra29 | Logika Edit Sel & Rumus Volume RabItemTableOultra29
import { computed, reactive, type Ref } from "vue";
import {
  bulatkan2DesimalOultra29,
  bulatkanRupiahOultra29,
  evaluasiRumusVolumeOultra29,
  formatAngkaOultra29,
  formatRupiahOultra29,
  type ItemRabInputOultra29,
} from "../components/laporan/laporanSharedOultra29";

export type KolomEditRabOultra29 =
  | "volKontrak"
  | "hargaSatuan"
  | "mingguIni"
  | "mingguLalu";

export function useRabItemTableOultra29(params: {
  items: Ref<ItemRabInputOultra29[]>;
  totalBobotRealisasi: Ref<number>;
}) {
  const { items, totalBobotRealisasi } = params;

  const draftTeks = reactive<Record<string, string>>({});
  const statusErrorRumus = reactive<Record<string, boolean>>({});

  const sudahSelesai100Persen = computed(
    () => Number(totalBobotRealisasi.value || 0) >= 100,
  );

  const kunciSel = (idx: number, field: KolomEditRabOultra29) =>
    `${idx}-${field}`;

  const mulaiEditSel = (idx: number, field: KolomEditRabOultra29) => {
    const key = kunciSel(idx, field);
    const item = items.value[idx];
    if (!item) return;

    if (field === "volKontrak") {
      draftTeks[key] = item.volumeKontrak ? String(item.volumeKontrak) : "";
    } else if (field === "hargaSatuan") {
      draftTeks[key] = item.hargaSatuanKontrak
        ? String(item.hargaSatuanKontrak)
        : "";
    } else if (field === "mingguIni") {
      draftTeks[key] =
        item.rumusMingguIni ||
        (item.volumeMingguIni ? String(item.volumeMingguIni) : "");
    } else if (field === "mingguLalu") {
      draftTeks[key] =
        item.rumusMingguLalu ||
        (item.volumeMingguLalu ? String(item.volumeMingguLalu) : "");
    }
  };

  const selesaiEditSel = (idx: number, field: KolomEditRabOultra29) => {
    const key = kunciSel(idx, field);
    const item = items.value[idx];
    const raw = draftTeks[key];
    delete draftTeks[key];

    if (!item || raw === undefined) return;

    if (field === "volKontrak") {
      const parsed = parseFloat(raw.replace(/,/g, "."));
      item.volumeKontrak = Number.isFinite(parsed)
        ? bulatkan2DesimalOultra29(Math.max(0, parsed))
        : 0;
      return;
    }

    if (field === "hargaSatuan") {
      const bersih = raw.replace(/[^0-9.,]/g, "").replace(/,/g, ".");
      const parsed = parseFloat(bersih);
      item.hargaSatuanKontrak = Number.isFinite(parsed)
        ? bulatkanRupiahOultra29(Math.max(0, parsed))
        : 0;
      return;
    }

    const hasil = evaluasiRumusVolumeOultra29(raw);
    statusErrorRumus[key] = !hasil.valid;
    if (hasil.valid) {
      if (field === "mingguIni") {
        item.volumeMingguIni = hasil.nilai;
        item.rumusMingguIni = hasil.rumus;
      } else {
        item.volumeMingguLalu = hasil.nilai;
        item.rumusMingguLalu = hasil.rumus;
      }
    }
  };

  const nilaiTampilSel = (
    idx: number,
    field: KolomEditRabOultra29,
  ): string => {
    const key = kunciSel(idx, field);
    if (key in draftTeks) return draftTeks[key];
    const item = items.value[idx];
    if (!item) return "";

    if (field === "volKontrak")
      return formatAngkaOultra29(item.volumeKontrak, 2);
    if (field === "hargaSatuan")
      return formatRupiahOultra29(item.hargaSatuanKontrak);
    if (field === "mingguIni")
      return formatAngkaOultra29(item.volumeMingguIni, 2);
    return formatAngkaOultra29(item.volumeMingguLalu, 2);
  };

  return {
    draftTeks,
    statusErrorRumus,
    sudahSelesai100Persen,
    kunciSel,
    mulaiEditSel,
    selesaiEditSel,
    nilaiTampilSel,
  };
}
