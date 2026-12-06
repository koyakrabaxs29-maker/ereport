<!-- File: frontend/src/components/laporan/PrintTabelTenagaKerja.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import { DEVELOPER_ID_OULTRA29 } from "./laporanShared";

type HariKey = "SENIN" | "SELASA" | "RABU" | "KAMIS" | "JUMAT" | "SABTU" | "MINGGU";

const HARI_LIST: HariKey[] = [
  "SENIN",
  "SELASA",
  "RABU",
  "KAMIS",
  "JUMAT",
  "SABTU",
  "MINGGU",
];

const HARI_LABEL: Record<HariKey, string> = {
  SENIN: "SENIN",
  SELASA: "SELASA",
  RABU: "RABU",
  KAMIS: "KAMIS",
  JUMAT: "JUM'AT",
  SABTU: "SABTU",
  MINGGU: "MINGGU",
};

const props = defineProps<{
  daftarTenaga: any[];
}>();

const cuacaMap = computed<Record<HariKey, string>>(() => {
  const first: any = Array.isArray(props.daftarTenaga) ? props.daftarTenaga[0] : null;
  const src = first?.cuacaHarian || {};
  const out = {} as Record<HariKey, string>;
  for (const h of HARI_LIST) {
    out[h] = src[h] && src[h] !== "-" ? String(src[h]) : "";
  }
  return out;
});

const jamMap = computed<Record<HariKey, number>>(() => {
  const first: any = Array.isArray(props.daftarTenaga) ? props.daftarTenaga[0] : null;
  const src = first?.jamKerjaHarian || {};
  const out = {} as Record<HariKey, number>;
  for (const h of HARI_LIST) {
    out[h] = Number(src[h] || 0);
  }
  return out;
});

const totalJam = computed(() =>
  HARI_LIST.reduce((acc, h) => acc + Number(jamMap.value[h] || 0), 0),
);

const totalHari = computed<Record<HariKey, number>>(() => {
  const out = {} as Record<HariKey, number>;
  for (const h of HARI_LIST) {
    out[h] = (props.daftarTenaga || []).reduce(
      (acc, tk) => acc + Number(tk?.harian?.[h] || 0),
      0,
    );
  }
  return out;
});

const totalKeseluruhan = computed(() =>
  (props.daftarTenaga || []).reduce(
    (acc, tk) => acc + Number(tk?.pria || 0) + Number(tk?.wanita || 0),
    0,
  ),
);
</script>

<template>
  <div class="space-y-4 rounded-[4px] overflow-x-auto print:overflow-visible print:rounded-none" :data-dev="DEVELOPER_ID_OULTRA29">
    <table class="w-full text-[9.5px] border-collapse border border-slate-900">
      <thead class="font-bold text-center uppercase bg-slate-100/90 text-slate-900 print:bg-transparent">
        <tr>
          <th rowspan="3" class="p-1.5 border border-slate-900 w-10 align-bottom">NO.</th>
          <th colspan="2" class="p-1.5 border border-slate-900">HARI</th>
          <th v-for="h in HARI_LIST" :key="h" rowspan="3" class="p-1.5 border border-slate-900">
            {{ HARI_LABEL[h] }}
          </th>
          <th rowspan="3" class="p-1.5 border border-slate-900 w-16">JUMLAH</th>
        </tr>
        <tr>
          <th rowspan="2" class="p-1.5 border border-slate-900">CUACA</th>
          <th class="p-1 border border-slate-900 text-[8.5px]">BAIK</th>
        </tr>
        <tr>
          <th class="p-1 border border-slate-900 text-[8.5px]">HUJAN</th>
        </tr>
      </thead>
      <tbody>
        <tr class="font-semibold">
          <td class="p-1.5 border border-slate-900 text-center">1.</td>
          <td colspan="2" class="p-1.5 border border-slate-900">JUMLAH JAM KERJA</td>
          <td v-for="h in HARI_LIST" :key="`jk-${h}`" class="p-1.5 border border-slate-900 text-center">
            {{ jamMap[h] }}
          </td>
          <td class="p-1.5 border border-slate-900 text-center font-bold">{{ totalJam }}</td>
        </tr>
        <tr v-for="(tk, i) in daftarTenaga" :key="i">
          <td class="p-1.5 border border-slate-900 text-center">{{ tk.kode || `${i + 2}.` }}</td>
          <td colspan="2" class="p-1.5 border border-slate-900">{{ tk.jabatan }}</td>
          <td v-for="h in HARI_LIST" :key="`v-${i}-${h}`" class="p-1.5 border border-slate-900 text-center">
            {{ Number(tk?.harian?.[h] || 0) }}
          </td>
          <td class="p-1.5 border border-slate-900 text-center font-bold">
            {{ Number(tk?.pria || 0) + Number(tk?.wanita || 0) }}
          </td>
        </tr>
        <tr class="font-extrabold">
          <td class="p-1.5 border border-slate-900"></td>
          <td colspan="2" class="p-1.5 border border-slate-900">JUMLAH</td>
          <td v-for="h in HARI_LIST" :key="`s-${h}`" class="p-1.5 border border-slate-900 text-center">
            {{ totalHari[h] }}
          </td>
          <td class="p-1.5 border border-slate-900 text-center">{{ totalKeseluruhan }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>