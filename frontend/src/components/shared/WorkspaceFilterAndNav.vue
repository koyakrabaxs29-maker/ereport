<!-- File: frontend/src/components/WorkspaceFilterAndNav.vue | Developer ID: Oultra29 -->
<script setup lang="ts">
const DEVELOPER_ID_OULTRA29 = "Oultra29";

defineProps<{
  isAuthenticated: boolean;
  isPA: boolean;
  daftarBidangTampil: Array<{
    kode: string;
    label: string;
    aktifClass: string;
  }>;
  bidangAktif: string;
  daftarPaket: any[];
  paketTerpilihId: string;
  pesanStatus: string;
  modeWorkspace: string;
  jumlahNotifikasi: number;
  bolehKirimLaporan: boolean;
  bolehPantauDetailLaporan: boolean;
  bolehInputPekerjaan: boolean;
  bolehKelolaAkun: boolean;
  bolehKelolaPPK?: boolean;
  peranPengguna?: string;
}>();

const emit = defineEmits<{
  (e: "pilih-bidang", kode: string): void;
  (e: "update:paketTerpilihId", id: string): void;
  (e: "sinkronkan"): void;
  (e: "ubah-mode", mode: string): void;
}>();

const INACTIVE_TAB_CLASS =
  "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900";
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="w-full space-y-4">
    <!-- Bilah Filter Bidang Teknis Full-Width -->
    <section
      class="w-full border-y border-slate-200 bg-white px-5 py-3.5 sm:px-8 space-y-2.5"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="mr-1 text-xs font-extrabold uppercase tracking-wider text-slate-700"
          >
            Bidang Teknis:
          </span>
          <button
            v-for="b in daftarBidangTampil"
            :key="b.kode"
            type="button"
            class="rounded-full border px-4 py-1.5 text-xs font-extrabold transition duration-150"
            :class="
              bidangAktif === b.kode
                ? b.aktifClass
                : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            "
            @click="emit('pilih-bidang', b.kode)"
          >
            {{ b.label }}
          </button>
        </div>

        <div v-if="isAuthenticated" class="flex flex-wrap items-center gap-2">
          <select
            :value="paketTerpilihId"
            class="w-full sm:w-auto sm:min-w-[260px] max-w-full rounded-[4px] border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-950 focus:border-sky-500 focus:outline-none"
            @change="
              emit(
                'update:paketTerpilihId',
                ($event.target as HTMLSelectElement).value,
              )
            "
          >
            <option v-if="daftarPaket.length === 0" value="">
              (Belum ada paket pada bidang ini)
            </option>
            <option v-for="pkt in daftarPaket" :key="pkt.id" :value="pkt.id">
              {{ pkt.kodePaket }} — {{ pkt.namaPaket }}
            </option>
          </select>
          <button
            type="button"
            class="rounded-[4px] bg-sky-100 px-3 py-1.5 text-xs font-extrabold text-sky-800 hover:bg-sky-200 transition"
            @click="emit('sinkronkan')"
          >
            Sinkronkan API
          </button>
        </div>
      </div>

      <p
        v-if="pesanStatus"
        class="rounded-[4px] border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-900"
      >
        {{ pesanStatus }}
      </p>
    </section>

    <!-- Bilah Navigasi Workspace Adaptif Peran (Full-Width) -->
    <section
      class="w-full border-y border-slate-200 bg-white px-5 py-3.5 sm:px-8 flex flex-wrap items-center justify-between gap-3"
    >
      <div class="flex flex-wrap gap-3">
        <!-- Ringkasan Makro Bidang (PA) -->
        <button
          v-if="isPA"
          type="button"
          class="rounded-[4px] border px-5 py-2.5 text-xs font-extrabold transition duration-150 flex items-center gap-2 sm:text-sm"
          :class="
            modeWorkspace === 'RINGKASAN_PA'
              ? 'border-sky-600 bg-gradient-to-r from-sky-600 to-blue-700 text-white shadow-md ring-2 ring-sky-300'
              : INACTIVE_TAB_CLASS
          "
          @click="emit('ubah-mode', 'RINGKASAN_PA')"
        >
          <span
            v-if="modeWorkspace === 'RINGKASAN_PA'"
            class="h-2 w-2 rounded-full bg-white animate-pulse"
          />
          <span>Ringkasan Makro Bidang</span>
        </button>

        <!-- Kirim Laporan (Pembantu PPTK / Pengawas) -->
        <button
          v-if="bolehKirimLaporan"
          type="button"
          class="rounded-[4px] border px-5 py-2.5 text-xs font-extrabold transition duration-150 flex items-center gap-2 sm:text-sm"
          :class="
            modeWorkspace === 'INPUT_LAPORAN'
              ? 'border-blue-600 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-md ring-2 ring-blue-300'
              : INACTIVE_TAB_CLASS
          "
          @click="emit('ubah-mode', 'INPUT_LAPORAN')"
        >
          <span
            v-if="modeWorkspace === 'INPUT_LAPORAN'"
            class="h-2 w-2 rounded-full bg-white animate-pulse"
          />
          <span>Kirim Laporan</span>
        </button>

        <!-- Verifikasi PPTK / PPK -->
        <button
          v-if="bolehPantauDetailLaporan || bolehKirimLaporan"
          type="button"
          class="rounded-[4px] border px-5 py-2.5 text-xs font-extrabold transition duration-150 flex items-center gap-2 sm:text-sm"
          :class="
            modeWorkspace === 'VERIFIKASI_PPTK'
              ? 'border-emerald-600 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white shadow-md ring-2 ring-emerald-300'
              : INACTIVE_TAB_CLASS
          "
          @click="emit('ubah-mode', 'VERIFIKASI_PPTK')"
        >
          <span
            v-if="modeWorkspace === 'VERIFIKASI_PPTK'"
            class="h-2 w-2 rounded-full bg-white animate-pulse"
          />
          <span>{{
            ['PENYEDIA_JASA', 'PENYEDIA'].includes(String(peranPengguna || '').toUpperCase())
              ? 'Verifikasi Konsultan Pengawas &rarr; PPTK / PPK'
              : 'Verifikasi PPTK / PPK'
          }}</span>
          <span
            v-if="jumlahNotifikasi > 0"
            class="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-black text-slate-950 shadow-2xs"
          >
            {{ jumlahNotifikasi }}
          </span>
        </button>

        <!-- Ruang Kendali PPK -->
        <button
          v-if="bolehKelolaPPK"
          type="button"
          class="rounded-[4px] border px-5 py-2.5 text-xs font-extrabold transition duration-150 flex items-center gap-2 sm:text-sm"
          :class="
            modeWorkspace === 'MODUL_PPK'
              ? 'border-slate-900 bg-gradient-to-r from-slate-800 to-slate-950 text-white shadow-md ring-2 ring-slate-400'
              : INACTIVE_TAB_CLASS
          "
          @click="emit('ubah-mode', 'MODUL_PPK')"
        >
          <span
            v-if="modeWorkspace === 'MODUL_PPK'"
            class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"
          />
          <span>Ruang Kendali PPK</span>
        </button>

        <!-- Input Pekerjaan (KPA) -->
        <button
          v-if="bolehInputPekerjaan"
          type="button"
          class="rounded-[4px] border px-5 py-2.5 text-xs font-extrabold transition duration-150 flex items-center gap-2 sm:text-sm"
          :class="
            modeWorkspace === 'INPUT_PEKERJAAN'
              ? 'border-amber-600 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md ring-2 ring-amber-300'
              : INACTIVE_TAB_CLASS
          "
          @click="emit('ubah-mode', 'INPUT_PEKERJAAN')"
        >
          <span
            v-if="modeWorkspace === 'INPUT_PEKERJAAN'"
            class="h-2 w-2 rounded-full bg-white animate-pulse"
          />
          <span>Input Pekerjaan</span>
        </button>

        <!-- Manajemen Akun (PA / KPA) -->
        <button
          v-if="bolehKelolaAkun"
          type="button"
          class="rounded-[4px] border px-5 py-2.5 text-xs font-extrabold transition duration-150 flex items-center gap-2 sm:text-sm"
          :class="
            modeWorkspace === 'MANAJEMEN_AKUN'
              ? 'border-indigo-600 bg-gradient-to-r from-indigo-600 to-violet-700 text-white shadow-md ring-2 ring-indigo-300'
              : INACTIVE_TAB_CLASS
          "
          @click="emit('ubah-mode', 'MANAJEMEN_AKUN')"
        >
          <span
            v-if="modeWorkspace === 'MANAJEMEN_AKUN'"
            class="h-2 w-2 rounded-full bg-white animate-pulse"
          />
          <span>Manajemen Akun</span>
        </button>
      </div>
    </section>
  </div>
</template>
