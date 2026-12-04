<!-- File: frontend/src/components/laporan/PrintLaporanBulananOultra29.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
import { computed } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  type MetadataKontrakOultra29,
} from "./laporanSharedOultra29";

const props = defineProps<{
  form: {
    nomorLaporan: string;
    tanggalLaporan: string;
    namaPaket: string;
    lokasiKegiatan: string;
  };
  infoBidangAktif: {
    kepalaBidang: string;
    nipKabid: string;
  };
  namaPelapor: string;
  dataBulanan?: any;
  metadataKontrak?: MetadataKontrakOultra29 | null;
  statusVerifikasi?: string;
}>();

const kegiatanVal = computed(
  () =>
    props.dataBulanan?.kegiatan ||
    props.metadataKontrak?.namaKegiatan ||
    props.form.lokasiKegiatan ||
    "-",
);

const pekerjaanVal = computed(
  () =>
    props.dataBulanan?.pekerjaan ||
    props.metadataKontrak?.namaPekerjaan ||
    props.form.namaPaket ||
    "-",
);

const instansiVal = computed(
  () => props.dataBulanan?.instansi || "DPUPR Kabupaten Karimun",
);

const kontraktorVal = computed(
  () =>
    props.dataBulanan?.kontraktor ||
    props.metadataKontrak?.namaPenyediaJasa ||
    props.namaPelapor ||
    "-",
);

const suratPerjanjianVal = computed(
  () =>
    props.dataBulanan?.suratPerjanjianKerja ||
    props.metadataKontrak?.nomorSpkKontrak ||
    props.form.nomorLaporan ||
    "-",
);

const tanggalSpkVal = computed(
  () =>
    props.dataBulanan?.tanggalSpk ||
    props.metadataKontrak?.tanggalSpkKontrak ||
    "-",
);

const waktuPelaksanaanVal = computed(
  () => props.dataBulanan?.waktuPelaksanaan || "-",
);

const pekerjaanDimulaiVal = computed(
  () =>
    props.dataBulanan?.pekerjaanDimulaiTgl ||
    props.metadataKontrak?.tanggalMulai ||
    props.form.tanggalLaporan ||
    "-",
);

const pekerjaanSelesaiVal = computed(
  () =>
    props.dataBulanan?.pekerjaanSelesaiTgl ||
    props.metadataKontrak?.tanggalSelesai ||
    "-",
);

const bulanKeVal = computed(() => {
  if (props.dataBulanan?.bulanKe) return props.dataBulanan.bulanKe;
  const bln = Number(props.metadataKontrak?.bulanKe || 1);
  const romawi = ["I", "II", "III", "IV", "V", "VI"];
  return romawi[bln - 1] || String(bln);
});

const tanggalMulaiMingguanBulan1 = computed(
  () =>
    props.dataBulanan?.tanggalPeriodeMulai ||
    props.metadataKontrak?.tanggalMulai ||
    props.form.tanggalLaporan ||
    "-",
);

const tanggalSelesaiMingguanBulan1 = computed(
  () =>
    props.dataBulanan?.tanggalPeriodeSelesai ||
    props.metadataKontrak?.tanggalSelesai ||
    "-",
);

const itemsVal = computed(() => {
  if (Array.isArray(props.dataBulanan?.items) && props.dataBulanan.items.length > 0) {
    return props.dataBulanan.items;
  }
  return [];
});

const grupDivisiBulanan = computed(() => {
  const map = new Map<string, any[]>();
  itemsVal.value.forEach((it: any, idx: number) => {
    const divisi = String(it?.kategoriDivisi || "I. PEKERJAAN UTAMA").trim();
    if (!map.has(divisi)) map.set(divisi, []);
    map.get(divisi)!.push({
      ...it,
      nomorUrut: it?.nomorUrut ?? idx + 1,
    });
  });
  return Array.from(map.entries()).map(([divisi, items]) => ({
    divisi,
    items,
  }));
});

const totalBobotVal = computed(() =>
  Number(
    props.dataBulanan?.totalBobot ??
      itemsVal.value.reduce((acc: number, it: any) => acc + Number(it?.nilaiBobotPersen || 0), 0),
  ),
);

const totalTingkatPenyelesaianVal = computed(() =>
  Number(
    props.dataBulanan?.totalTingkatPenyelesaian ??
      itemsVal.value.reduce((acc: number, it: any) => {
        const bobot = Number(it?.nilaiBobotPersen || 0);
        const tahap = Number(it?.tahapPenyelesaianPersen || 0);
        return acc + (bobot * tahap) / 100;
      }, 0),
  ),
);
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="space-y-4 text-xs text-slate-900">
    <!-- Judul Header 2 Baris di Tengah Halaman -->
    <div class="text-center font-extrabold uppercase leading-snug pt-1">
      <div>LAPORAN BULANAN</div>
      <div>KEMAJUAN PEKERJAAN</div>
    </div>

    <!-- Blok Atas Tanpa Border: Kiri (KEGIATAN & PEKERJAAN), Kanan (BULAN KE / TANGGAL / S.D. TANGGAL) -->
    <div class="grid grid-cols-12 gap-4 py-1">
      <div class="col-span-8 space-y-2">
        <div class="flex items-start">
          <span class="font-bold inline-block w-48 shrink-0">KEGIATAN</span>
          <span class="mr-2">:</span>
          <span class="font-semibold">{{ kegiatanVal }}</span>
        </div>
        <div class="flex items-start">
          <span class="font-bold inline-block w-48 shrink-0">PEKERJAAN</span>
          <span class="mr-2">:</span>
          <span class="font-semibold">{{ pekerjaanVal }}</span>
        </div>
      </div>

      <div class="col-span-4 space-y-1">
        <div class="flex items-start">
          <span class="font-semibold inline-block w-28 shrink-0">BULAN KE</span>
          <span class="mr-2">:</span>
          <span>{{ bulanKeVal }}</span>
        </div>
        <div class="flex items-start">
          <span class="font-semibold inline-block w-28 shrink-0">TANGGAL</span>
          <span class="mr-2">:</span>
          <span>{{ tanggalMulaiMingguanBulan1 }}</span>
        </div>
        <div class="flex items-start">
          <span class="font-semibold inline-block w-28 shrink-0">S.D. TANGGAL</span>
          <span class="mr-2">:</span>
          <span>{{ tanggalSelesaiMingguanBulan1 }}</span>
        </div>
      </div>
    </div>

    <!-- Blok Identitas Kontrak Tanpa Border (Tanggal SPK Sejajar dengan Surat Perjanjian Kerja) -->
    <div class="py-1 space-y-1">
      <div class="flex items-start">
        <span class="font-bold inline-block w-48 shrink-0">INSTANSI</span>
        <span class="mr-2">:</span>
        <span>{{ instansiVal }}</span>
      </div>
      <div class="flex items-start">
        <span class="font-bold inline-block w-48 shrink-0">KONTRAKTOR</span>
        <span class="mr-2">:</span>
        <span>{{ kontraktorVal }}</span>
      </div>
      <div class="grid grid-cols-12 gap-4 items-start">
        <div class="col-span-8 flex items-start">
          <span class="font-bold inline-block w-48 shrink-0">SURAT PERJANJIAN KERJA</span>
          <span class="mr-2">:</span>
          <span>{{ suratPerjanjianVal }}</span>
        </div>
        <div class="col-span-4 flex items-start">
          <span class="font-bold inline-block w-28 shrink-0">TANGGAL</span>
          <span class="mr-2">:</span>
          <span>{{ tanggalSpkVal }}</span>
        </div>
      </div>
      <div class="flex items-start">
        <span class="font-bold inline-block w-48 shrink-0">WAKTU PELAKSANAAN</span>
        <span class="mr-2">:</span>
        <span>{{ waktuPelaksanaanVal }}</span>
      </div>
      <div class="flex items-start">
        <span class="font-bold inline-block w-48 shrink-0">PEKERJAAN DIMULAI TGL</span>
        <span class="mr-2">:</span>
        <span>{{ pekerjaanDimulaiVal }}</span>
      </div>
      <div class="flex items-start">
        <span class="font-bold inline-block w-48 shrink-0">PEKERJAAN SELESAI TGL</span>
        <span class="mr-2">:</span>
        <span>{{ pekerjaanSelesaiVal }}</span>
      </div>
    </div>

    <table
      class="w-full table-fixed text-[10px] border-collapse border-0 print:border print:border-slate-900"
    >
      <thead
        class="text-center font-bold uppercase bg-slate-100/90 text-slate-700 print:bg-transparent print:text-slate-900"
      >
        <tr>
          <th class="px-1 py-2 print:p-1 border-0 print:border print:border-slate-900 w-10">
            NO
          </th>
          <th class="px-2 py-2 print:p-1 border-0 print:border print:border-slate-900 text-left">
            URAIAN PEKERJAAN
          </th>
          <th class="px-1 py-2 print:p-1 border-0 print:border print:border-slate-900 w-24">
            VOLUME JENIS PEKERJAAN
          </th>
          <th class="px-1 py-2 print:p-1 border-0 print:border print:border-slate-900 w-24">
            NILAI BOBOT TIAP BAGIAN TERHADAP SELURUH PEKERJAAN (%)
          </th>
          <th class="px-1 py-2 print:p-1 border-0 print:border print:border-slate-900 w-24">
            TAHAP PENYELESAIAN TIAP BAGIAN PEKERJAAN (%)
          </th>
          <th class="px-1 py-2 print:p-1 border-0 print:border print:border-slate-900 w-28">
            TINGKAT PENYELESAIAN TIAP BAGIAN TERHADAP SELURUH PEKERJAAN (%)
          </th>
        </tr>
        <tr class="bg-slate-100/60 print:bg-transparent">
          <td class="py-0.5 border-0 print:border print:border-slate-900">1</td>
          <td class="py-0.5 border-0 print:border print:border-slate-900">2</td>
          <td class="py-0.5 border-0 print:border print:border-slate-900">3</td>
          <td class="py-0.5 border-0 print:border print:border-slate-900">4</td>
          <td class="py-0.5 border-0 print:border print:border-slate-900">5</td>
          <td class="py-0.5 border-0 print:border print:border-slate-900">6</td>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 print:divide-none">
        <template v-for="(grup, gIdx) in grupDivisiBulanan" :key="gIdx">
          <tr class="font-bold bg-slate-50/90 print:bg-transparent">
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-1 border-0 print:border-x print:border-slate-900 text-center text-blue-950 print:text-slate-900"
            >
              {{ grup.divisi.split(".")[0] }}
            </td>
            <td
              colspan="5"
              class="px-1.5 py-1.5 print:hidden uppercase text-blue-950"
            >
              {{
                grup.divisi.includes(".")
                  ? grup.divisi.split(".").slice(1).join(".").trim()
                  : grup.divisi
              }}
            </td>
            <td
              class="hidden print:table-cell print:px-1 print:py-1 print:border-x print:border-slate-900 uppercase text-slate-900"
            >
              {{
                grup.divisi.includes(".")
                  ? grup.divisi.split(".").slice(1).join(".").trim()
                  : grup.divisi
              }}
            </td>
            <td
              v-for="n in 4"
              :key="n"
              class="hidden print:table-cell print:border-x print:border-slate-900"
            ></td>
          </tr>

          <tr
            v-for="(it, idx) in grup.items"
            :key="idx"
            class="odd:bg-white even:bg-slate-50/50 print:bg-transparent"
          >
            <td
              class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-center text-slate-500 print:text-slate-900 tabular-nums"
            >
              {{ (it as any).nomorUrut || idx + 1 }}
            </td>
            <td class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900">
              {{ it.uraianPekerjaan || "-" }}
            </td>
            <td class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-center tabular-nums">
              {{ (it as any).volumeJenisPekerjaan || it.satuan || "-" }}
            </td>
            <td class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums">
              {{ Number((it as any).nilaiBobotPersen ?? it.bobotKontrakPersen ?? 0).toFixed(2) }}%
            </td>
            <td class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right tabular-nums">
              {{ Number((it as any).tahapPenyelesaianPersen ?? it.bobotMingguIniPersen ?? 0).toFixed(2) }}%
            </td>
            <td class="px-1.5 py-1.5 print:px-1 print:py-0.5 border-0 print:border-x print:border-slate-900 text-right font-semibold tabular-nums">
              {{
                (
                  (Number((it as any).nilaiBobotPersen ?? it.bobotKontrakPersen ?? 0) *
                    Number((it as any).tahapPenyelesaianPersen ?? it.bobotMingguIniPersen ?? 0)) /
                  100
                ).toFixed(2)
              }}%
            </td>
          </tr>
        </template>
      </tbody>
      <tfoot class="bg-slate-100/90 print:bg-transparent font-bold">
        <tr>
          <td colspan="3" class="p-1.5 print:p-1 border-0 print:border print:border-slate-900 text-right">
            TOTAL
          </td>
          <td class="p-1.5 print:p-1 border-0 print:border print:border-slate-900 text-right tabular-nums">
            {{ totalBobotVal.toFixed(2) }}%
          </td>
          <td class="p-1.5 print:p-1 border-0 print:border print:border-slate-900 text-center">
            -
          </td>
          <td class="p-1.5 print:p-1 border-0 print:border print:border-slate-900 text-right tabular-nums">
            {{ totalTingkatPenyelesaianVal.toFixed(2) }}%
          </td>
        </tr>
      </tfoot>
    </table>

    <div class="pt-6 space-y-6 text-center text-[11px] avoid-page-break">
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
      <div class="grid grid-cols-2 gap-8">
        <div class="space-y-14">
          <div>
            <p>Disetujui Oleh,</p>
            <p class="font-bold uppercase">{{ dataBulanan?.konsultanPengawas || metadataKontrak?.namaKonsultanPengawas || "CV/PT (Konsultan Pengawas)" }}</p>
          </div>
          <div>
            <p class="font-bold underline">
              {{ dataBulanan?.namaKonsultan || metadataKontrak?.namaSupervisiEngineering || "Nama Lengkap" }}
            </p>
            <p>Direktur</p>
          </div>
        </div>

        <div class="space-y-14">
          <div>
            <p>Dibuat Oleh,</p>
            <p class="font-bold uppercase">{{ dataBulanan?.penyediaJasa || metadataKontrak?.namaPenyediaJasa || kontraktorVal || "CV/PT (Penyedia Jasa)" }}</p>
          </div>
          <div>
            <p class="font-bold underline">
              {{ dataBulanan?.namaPenyedia || metadataKontrak?.namaPelaksanaTeknis || namaPelapor || "Nama Lengkap" }}
            </p>
            <p>Direktur</p>
          </div>
        </div>
      </div>

      <div class="flex justify-center pt-2">
        <div class="space-y-14 w-80">
          <div>
            <p>Diketahui Oleh,</p>
            <p class="font-bold uppercase">PEJABAT PEMBUAT KOMITMEN</p>
          </div>
          <div>
            <p class="font-bold underline">
              {{ dataBulanan?.namaPpk || metadataKontrak?.namaPptk || infoBidangAktif.kepalaBidang || "Nama Lengkap" }}
            </p>
            <p>NIP. {{ dataBulanan?.nipPpk || metadataKontrak?.nipPptk || infoBidangAktif.nipKabid || "-" }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>