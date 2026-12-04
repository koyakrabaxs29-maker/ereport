<!-- File: frontend/src/components/laporan/RabItemTableOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed, reactive } from "vue";
import {
  bulatkan2DesimalOultra29,
  bulatkanRupiahOultra29,
  DEVELOPER_ID_OULTRA29,
  evaluasiRumusVolumeOultra29,
  formatAngkaOultra29,
  formatRupiahOultra29,
  type BarisKalkulasiRabOultra29,
  type ItemRabInputOultra29,
} from "./laporanSharedOultra29";

const props = defineProps<{
  items: ItemRabInputOultra29[];
  barisKalkulasi: BarisKalkulasiRabOultra29[];
  totalNilaiKontrak: number;
  totalBobotKontrak: number;
  totalBobotRealisasi: number;
  mingguKeAktif: number;
  isSavingRab: boolean;
}>();

const emit = defineEmits<{
  (e: "hapus-baris", idx: number): void;
  (e: "tambah-baris"): void;
  (e: "simpan-rab"): void;
  (e: "submit-lanjut-minggu"): void;
}>();

const draftTeks = reactive<Record<string, string>>({});
const statusErrorRumus = reactive<Record<string, boolean>>({});

const sudahSelesai100Persen = computed(
  () => Number(props.totalBobotRealisasi || 0) >= 100,
);

const kunciSel = (
  idx: number,
  field: "volKontrak" | "hargaSatuan" | "mingguIni" | "mingguLalu",
) => `${idx}-${field}`;

const mulaiEditSel = (
  idx: number,
  field: "volKontrak" | "hargaSatuan" | "mingguIni" | "mingguLalu",
) => {
  const key = kunciSel(idx, field);
  const item = props.items[idx];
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

const selesaiEditSel = (
  idx: number,
  field: "volKontrak" | "hargaSatuan" | "mingguIni" | "mingguLalu",
) => {
  const key = kunciSel(idx, field);
  const item = props.items[idx];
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
  field: "volKontrak" | "hargaSatuan" | "mingguIni" | "mingguLalu",
): string => {
  const key = kunciSel(idx, field);
  if (key in draftTeks) return draftTeks[key];
  const item = props.items[idx];
  if (!item) return "";

  if (field === "volKontrak") return formatAngkaOultra29(item.volumeKontrak, 2);
  if (field === "hargaSatuan")
    return formatRupiahOultra29(item.hargaSatuanKontrak);
  if (field === "mingguIni")
    return formatAngkaOultra29(item.volumeMingguIni, 2);
  return formatAngkaOultra29(item.volumeMingguLalu, 2);
};
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="space-y-2.5">
    <!-- Bar Atas Tabel Isian: Petunjuk Rumus Excel + Tombol Simpan RAB Kontrak & + Tambah Item RAB -->
    <div
      class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-blue-50/90 border border-blue-200 rounded-[4px] text-[11px] text-blue-950"
    >
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          :disabled="isSavingRab"
          @click="emit('simpan-rab')"
          class="px-3 py-1.5 rounded-[4px] bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-bold cursor-pointer"
        >
          {{ isSavingRab ? "Menyimpan RAB..." : "Simpan RAB Kontrak" }}
        </button>
        <button
          type="button"
          @click="emit('tambah-baris')"
          class="px-3 py-1.5 rounded-[4px] bg-white border border-blue-900 text-blue-900 hover:bg-blue-100/70 font-bold cursor-pointer"
        >
          + Tambah Item RAB
        </button>
      </div>
    </div>

    <!-- Tabel Isian Data Kontrak & Realisasi Mingguan -->
    <div class="overflow-x-auto border border-slate-300 rounded-[4px] bg-white">
      <table class="w-full border-collapse text-[11px]">
        <thead class="bg-slate-800 text-white text-center">
          <tr>
            <th rowspan="2" class="p-1.5 border border-slate-600 w-9">NO</th>
            <th rowspan="2" class="p-1.5 border border-slate-600 w-36">
              DIVISI
            </th>
            <th rowspan="2" class="p-1.5 border border-slate-600 min-w-[180px]">
              URAIAN PEKERJAAN
            </th>
            <th colspan="5" class="p-1 border border-slate-600 bg-slate-900">
              RAB KONTRAK
            </th>
            <th colspan="2" class="p-1 border border-slate-600 bg-blue-950">
              VOLUME REALISASI
            </th>
            <th colspan="2" class="p-1 border border-slate-600">
              BOBOT (%)
            </th>
            <th rowspan="2" class="p-1.5 border border-slate-600 w-20">
              TOTAL VOLUME
            </th>
            <th rowspan="2" class="p-1.5 border border-slate-600 w-20">
              TOTAL BOBOT
            </th>
            <th rowspan="2" class="p-1.5 border border-slate-600 w-8">Aksi</th>
          </tr>
          <tr>
            <th class="p-1 border border-slate-600 w-20">VOLUME</th>
            <th class="p-1 border border-slate-600 w-14">SAT.</th>
            <th class="p-1 border border-slate-600 w-28">HARGA SATUAN (Rp)</th>
            <th class="p-1 border border-slate-600 w-32 bg-slate-900/90">
              JUMLAH HARGA (Rp)
            </th>
            <th class="p-1 border border-slate-600 w-16">BOBOT %</th>
            <th class="p-1 border border-slate-600 w-28 bg-blue-950">
              MINGGU INI
            </th>
            <th class="p-1 border border-slate-600 w-28">MINGGU LALU</th>
            <th class="p-1 border border-slate-600 w-16">MINGGU INI</th>
            <th class="p-1 border border-slate-600 w-16">MINGGU LALU</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, idx) in barisKalkulasi"
            :key="idx"
            class="border-b border-slate-200 hover:bg-slate-50/70"
          >
            <td class="p-1 border border-slate-200">
              <input
                v-model="items[idx].nomorUrut"
                type="text"
                class="w-full px-1 py-1 border border-slate-300 rounded-[2px] text-center"
              />
            </td>
            <td class="p-1 border border-slate-200">
              <input
                v-model="items[idx].kategoriDivisi"
                type="text"
                class="w-full px-1.5 py-1 border border-slate-300 rounded-[2px] font-semibold"
              />
            </td>
            <td class="p-1 border border-slate-200">
              <input
                v-model="items[idx].uraianPekerjaan"
                type="text"
                class="w-full px-1.5 py-1 border border-slate-300 rounded-[2px]"
              />
            </td>

            <!-- Volume Kontrak (2 angka desimal) -->
            <td class="p-1 border border-slate-200">
              <input
                :value="nilaiTampilSel(idx, 'volKontrak')"
                @focus="mulaiEditSel(idx, 'volKontrak')"
                @input="
                  draftTeks[kunciSel(idx, 'volKontrak')] = (
                    $event.target as HTMLInputElement
                  ).value
                "
                @blur="selesaiEditSel(idx, 'volKontrak')"
                @keyup.enter="($event.target as HTMLInputElement).blur()"
                type="text"
                inputmode="decimal"
                class="w-full px-1.5 py-1 border border-slate-300 rounded-[2px] text-right font-mono tabular-nums"
              />
            </td>

            <!-- Satuan -->
            <td class="p-1 border border-slate-200">
              <input
                v-model="items[idx].satuan"
                type="text"
                class="w-full px-1 py-1 border border-slate-300 rounded-[2px] text-center"
              />
            </td>

            <!-- Harga Satuan (Rp) -->
            <td class="p-1 border border-slate-200">
              <input
                :value="nilaiTampilSel(idx, 'hargaSatuan')"
                @focus="mulaiEditSel(idx, 'hargaSatuan')"
                @input="
                  draftTeks[kunciSel(idx, 'hargaSatuan')] = (
                    $event.target as HTMLInputElement
                  ).value
                "
                @blur="selesaiEditSel(idx, 'hargaSatuan')"
                @keyup.enter="($event.target as HTMLInputElement).blur()"
                type="text"
                inputmode="numeric"
                class="w-full px-1.5 py-1 border border-slate-300 rounded-[2px] text-right font-mono tabular-nums"
              />
            </td>

            <!-- Jumlah Harga = Volume x Harga Satuan -->
            <td
              class="p-1.5 border border-slate-200 text-right font-mono font-semibold bg-slate-50/90 text-slate-900 tabular-nums whitespace-nowrap"
            >
              {{ formatRupiahOultra29(row.jumlahHargaKontrak) }}
            </td>

            <!-- Bobot % -->
            <td
              class="p-1.5 border border-slate-200 text-right font-semibold bg-slate-50 tabular-nums"
            >
              {{ row.bobotKontrakPersen.toFixed(2) }}%
            </td>

            <!-- Volume Realisasi Minggu Ini (Semua Baris Memiliki Fungsi Rumus Excel) -->
            <td class="p-1 border border-slate-200 bg-blue-50/60">
              <div class="relative flex items-center">
                <span
                  :title="
                    items[idx].rumusMingguIni
                      ? `Rumus aktif: ${items[idx].rumusMingguIni}`
                      : 'Ketik angka atau rumus Excel (=p*l*t)'
                  "
                  :class="[
                    'px-1 text-[9px] font-mono font-bold rounded-[2px] mr-1 select-none',
                    items[idx].rumusMingguIni
                      ? 'bg-blue-900 text-white'
                      : 'bg-blue-100 text-blue-800',
                  ]"
                >
                  fx
                </span>
                <input
                  :value="nilaiTampilSel(idx, 'mingguIni')"
                  :title="
                    items[idx].rumusMingguIni ||
                    'Ketik angka atau rumus Excel (=p*l*t)'
                  "
                  @focus="mulaiEditSel(idx, 'mingguIni')"
                  @input="
                    draftTeks[kunciSel(idx, 'mingguIni')] = (
                      $event.target as HTMLInputElement
                    ).value
                  "
                  @blur="selesaiEditSel(idx, 'mingguIni')"
                  @keyup.enter="($event.target as HTMLInputElement).blur()"
                  type="text"
                  placeholder="0.00 / =rumus"
                  :class="[
                    'w-full px-1.5 py-1 border rounded-[2px] text-right font-bold font-mono tabular-nums',
                    statusErrorRumus[kunciSel(idx, 'mingguIni')]
                      ? 'border-rose-500 bg-rose-50 text-rose-900'
                      : 'border-blue-400 bg-white',
                  ]"
                />
              </div>
            </td>

            <!-- Volume Realisasi Minggu Lalu (Semua Baris Memiliki Fungsi Rumus Excel) -->
            <td class="p-1 border border-slate-200">
              <div class="relative flex items-center">
                <span
                  :title="
                    items[idx].rumusMingguLalu
                      ? `Rumus aktif: ${items[idx].rumusMingguLalu}`
                      : 'Ketik angka atau rumus Excel (=p*l*t)'
                  "
                  :class="[
                    'px-1 text-[9px] font-mono font-bold rounded-[2px] mr-1 select-none',
                    items[idx].rumusMingguLalu
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 text-slate-600',
                  ]"
                >
                  fx
                </span>
                <input
                  :value="nilaiTampilSel(idx, 'mingguLalu')"
                  :title="
                    items[idx].rumusMingguLalu ||
                    'Ketik angka atau rumus Excel (=p*l*t)'
                  "
                  @focus="mulaiEditSel(idx, 'mingguLalu')"
                  @input="
                    draftTeks[kunciSel(idx, 'mingguLalu')] = (
                      $event.target as HTMLInputElement
                    ).value
                  "
                  @blur="selesaiEditSel(idx, 'mingguLalu')"
                  @keyup.enter="($event.target as HTMLInputElement).blur()"
                  type="text"
                  placeholder="0.00 / =rumus"
                  :class="[
                    'w-full px-1.5 py-1 border rounded-[2px] text-right font-mono tabular-nums',
                    statusErrorRumus[kunciSel(idx, 'mingguLalu')]
                      ? 'border-rose-500 bg-rose-50 text-rose-900'
                      : 'border-slate-300 bg-white',
                  ]"
                />
              </div>
            </td>

            <!-- Bobot Otomatis Minggu Ini -->
            <td
              class="p-1.5 border border-slate-200 text-right font-semibold bg-blue-50/30 tabular-nums"
            >
              {{ row.bobotMingguIniPersen.toFixed(2) }}
            </td>

            <!-- Bobot Otomatis Minggu Lalu -->
            <td class="p-1.5 border border-slate-200 text-right tabular-nums">
              {{ row.bobotMingguLaluPersen.toFixed(2) }}
            </td>

            <!-- Total Volume -->
            <td
              class="p-1.5 border border-slate-200 text-right font-semibold tabular-nums"
            >
              {{ row.totalVolumeKumulatif.toFixed(2) }}
            </td>

            <!-- Total Bobot -->
            <td
              class="p-1.5 border border-slate-200 text-right font-bold text-blue-950 tabular-nums"
            >
              {{ row.totalBobotKumulatifPersen.toFixed(2) }}
            </td>

            <td class="p-1 border border-slate-200 text-center">
              <button
                type="button"
                @click="emit('hapus-baris', idx)"
                class="text-rose-600 font-bold cursor-pointer"
              >
                ×
              </button>
            </td>
          </tr>
        </tbody>
        <tfoot class="bg-slate-100 font-bold text-slate-900">
          <tr>
            <td
              colspan="6"
              class="p-2 border border-slate-300 text-right uppercase"
            >
              Total Nilai Kontrak (Hasil Koreksi Aritmatik) &amp; Bobot :
            </td>
            <td
              class="p-2 border border-slate-300 text-right font-mono text-blue-950 tabular-nums whitespace-nowrap"
            >
              Rp {{ formatRupiahOultra29(totalNilaiKontrak) }}
            </td>
            <td class="p-2 border border-slate-300 text-right tabular-nums">
              {{ totalBobotKontrak.toFixed(2) }}%
            </td>
            <td
              colspan="5"
              class="p-2 border border-slate-300 text-right text-[10px] text-slate-600"
            >
              Total Progres Fisik Kumulatif :
            </td>
            <td
              class="p-2 border border-slate-300 text-right text-emerald-800 tabular-nums"
            >
              {{ totalBobotRealisasi.toFixed(2) }}%
            </td>
            <td class="p-2 border border-slate-300"></td>
          </tr>
        </tfoot>
      </table>
    </div>

    <!-- Bagian Bawah Tabel Isian: Tombol Submit / Selesai untuk Transisi ke Minggu Berikutnya hingga 100% -->
    <div
      class="flex flex-wrap items-center justify-between gap-3 pt-2 px-3 py-2.5 bg-white border border-slate-300 rounded-[4px]"
    >
      <div class="text-[11px] text-slate-700">
        <span class="font-bold text-slate-900"
          >Status Penyelesaian Pekerjaan (Minggu Ke-{{ mingguKeAktif }}):</span
        >
        Progres kumulatif saat ini
        <span class="font-extrabold text-blue-950"
          >{{ totalBobotRealisasi.toFixed(2) }}%</span
        >
        dari <span class="font-bold">100.00%</span>
        <span v-if="!sudahSelesai100Persen" class="text-slate-500">
          (Sisa bobot: {{ Math.max(0, 100 - totalBobotRealisasi).toFixed(2) }}%
          — wajib dilanjutkan ke Minggu Ke-{{ mingguKeAktif + 1 }}).
        </span>
        <span v-else class="text-emerald-700 font-bold">
          — Pekerjaan telah selesai 100%!
        </span>
      </div>

      <button
        type="button"
        @click="emit('submit-lanjut-minggu')"
        :class="[
          'px-4 py-2 rounded-[4px] font-extrabold text-xs text-white shadow-sm cursor-pointer transition-colors',
          sudahSelesai100Persen
            ? 'bg-emerald-700 hover:bg-emerald-600'
            : 'bg-blue-950 hover:bg-blue-900',
        ]"
      >
        {{
          sudahSelesai100Persen
            ? `Submit / Selesai Akhir (Minggu Ke-${mingguKeAktif} — 100%)`
            : `Submit / Selesai Minggu Ke-${mingguKeAktif} & Lanjut ke Minggu Ke-${mingguKeAktif + 1} →`
        }}
      </button>
    </div>
  </div>
</template>
