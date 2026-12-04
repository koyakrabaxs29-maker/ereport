<!-- File: frontend/src/components/RoleAdaptiveHeader.vue -->
<!-- Developer ID: Oultra29 | Sticky Header Responsif dengan Menu Burger HP & Logo Dinamis -->
<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

const DEVELOPER_ID_OULTRA29 = "Oultra29";

defineProps({
  jumlahNotifikasi: {
    type: Number,
    default: 0,
  },
  isAuthenticated: {
    type: Boolean,
    default: false,
  },
  namaPengguna: {
    type: String,
    default: "",
  },
  peranPengguna: {
    type: String,
    default: "",
  },
  loadingAuth: {
    type: Boolean,
    default: false,
  },
  authError: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["login", "logout"]);

const menuLoginTerbuka = ref(false);
const menuBurgerTerbuka = ref(false);
const emailInput = ref("pengawas.sda@karimunkab.go.id");
const passwordInput = ref("Karimun2026!");
const pilihanPeranLogin = ref("PENYEDIA_JASA");
const daftarPeranLogin = [
  { value: "PA", label: "1. PA" },
  { value: "KPA", label: "2. KPA" },
  { value: "PPK", label: "3. PPK" },
  { value: "PPTK", label: "4. PPTK" },
  { value: "PEMBANTU_PPTK", label: "5. Pembantu PPTK" },
  { value: "KONSULTAN_PENGAWAS", label: "6. Konsultan Pengawas" },
  { value: "PENYEDIA_JASA", label: "7. Penyedia Jasa" },
];
const isPeranNonAsnEmail = computed(() =>
  ["PENYEDIA_JASA", "KONSULTAN_PENGAWAS"].includes(pilihanPeranLogin.value)
);
const isScrolled = ref(false);

function tanganiScroll() {
  isScrolled.value = window.scrollY > 24;
}

onMounted(() => {
  tanganiScroll();
  window.addEventListener("scroll", tanganiScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", tanganiScroll);
});

function kirimLogin(presetEmail) {
  if (presetEmail) {
    emailInput.value = presetEmail;
  }
  emit("login", {
    email: emailInput.value,
    password: passwordInput.value,
    peran: pilihanPeranLogin.value,
  });
  menuLoginTerbuka.value = false;
  menuBurgerTerbuka.value = false;
}

async function aktifkanModePenyediaJasa() {
  await authStore.masukModePenyediaJasa("Penyedia Jasa (PT/CV)", props.bidangKode);
  menuLoginTerbuka.value = false;
  menuBurgerTerbuka.value = false;
  window.location.reload();
}

function handleLogoutBurger() {
  menuBurgerTerbuka.value = false;
  emit("logout");
}
</script>

<template>
  <header
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="sticky top-0 left-0 right-0 z-50 w-full max-w-full bg-gradient-to-r from-slate-950 via-sky-900 to-teal-800 text-white shadow-lg transition-shadow duration-300"
    :class="isScrolled ? 'shadow-xl' : 'shadow-lg'"
  >
    <div
      class="pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.26),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.26),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.14),transparent_45%)]"
    ></div>
    <div
      class="relative h-1.5 w-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400"
    ></div>

    <div class="relative w-full px-3 py-2 sm:px-8">
      <div
        class="flex items-center justify-between gap-2 sm:gap-4"
      >
        <!-- Kiri: Logo Dinamis & Judul (Kompatibel HP & Desktop) -->
        <div class="flex min-w-0 items-center gap-2.5 sm:gap-4">
          <img
            src="../../assets/report.png"
            alt="Logo e-Report"
            class="relative z-50 shrink-0 object-contain transition-all duration-300 ease-out"
            :class="
              isScrolled
                ? 'my-0 h-8 w-8 sm:h-10 sm:w-10 drop-shadow-md'
                : 'h-10 w-10 sm:-mt-10 sm:-mb-16 sm:h-20 sm:w-20 drop-shadow-2xl'
            "
          />

          <div class="min-w-0">
            <h1
              class="truncate text-lg font-black tracking-tight text-white sm:text-2xl"
            >
              e-Report
            </h1>
            <p class="truncate text-[11px] text-sky-100/90 sm:mt-0.5 sm:text-sm">
              Real-Time Progress Report
            </p>
          </div>
        </div>

        <!-- Sudut Kanan Atas: Menu Burger (HP) + Notifikasi & Sesi (Desktop) -->
        <div class="relative flex shrink-0 items-center gap-2 sm:gap-3">
          <div
            v-if="jumlahNotifikasi > 0"
            class="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 px-2.5 py-1.5 text-[11px] font-black text-white shadow-md ring-1 ring-white/30 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs"
          >
            <span>Antrean</span>
            <span
              class="rounded-full bg-white px-1.5 py-0.5 text-[11px] font-black text-slate-950 sm:px-2 sm:text-xs"
            >
              {{ jumlahNotifikasi }}
            </span>
          </div>

          <!-- Tombol Burger di Sudut Kanan Atas untuk Layar HP (< md) -->
          <button
            type="button"
            aria-label="Buka Menu Navigasi & Akun"
            :aria-expanded="menuBurgerTerbuka"
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white shadow-md backdrop-blur-md hover:bg-white/25 transition md:hidden"
            @click="menuBurgerTerbuka = !menuBurgerTerbuka"
          >
            <span v-if="!menuBurgerTerbuka" class="flex flex-col gap-1">
              <span class="block h-0.5 w-5 rounded bg-white"></span>
              <span class="block h-0.5 w-5 rounded bg-white"></span>
              <span class="block h-0.5 w-5 rounded bg-white"></span>
            </span>
            <span v-else class="text-base font-black leading-none">✕</span>
          </button>

          <!-- Kontrol Sesi Desktop (>= md) -->
          <div class="hidden items-center gap-2 md:flex">
            <template v-if="isAuthenticated">
              <div
                class="inline-flex max-w-md items-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md"
              >
                <span
                  class="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse"
                ></span>
                <span class="truncate">{{ namaPengguna }}</span>
                <span
                  v-if="peranPengguna"
                  class="shrink-0 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-black uppercase"
                >
                  {{ peranPengguna }}
                </span>
              </div>
              <button
                type="button"
                class="shrink-0 rounded-xl border border-rose-300/40 bg-rose-600/90 px-3.5 py-2 text-xs font-extrabold text-white shadow-md hover:bg-rose-500 transition"
                @click="emit('logout')"
              >
                Keluar
              </button>
            </template>

            <div v-else class="relative">
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg ring-1 ring-white/40 hover:from-amber-300 hover:to-orange-300 transition"
                @click="menuLoginTerbuka = !menuLoginTerbuka"
              >
                <span>Masuk / Login</span>
                <span class="text-[10px]">{{
                  menuLoginTerbuka ? "▲" : "▼"
                }}</span>
              </button>

              <div
                v-if="menuLoginTerbuka"
                class="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl z-50"
              >
                <div
                  class="flex items-center justify-between border-b border-slate-100 pb-3"
                >
                  <div>
                    <h3 class="text-sm font-extrabold text-slate-900">
                      Masuk Sesi e-Report
                    </h3>
                    <p class="text-[11px] text-slate-500">
                      Hubungkan paket pekerjaan &amp; verifikasi
                    </p>
                  </div>
                  <button
                    type="button"
                    class="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200"
                    @click="menuLoginTerbuka = false"
                  >
                    ✕
                  </button>
                </div>

                <form class="mt-3.5 space-y-3" @submit.prevent="kirimLogin()">
                  <div>
                    <label class="block text-xs font-bold text-slate-700"
                      >Peran / Jabatan Login</label
                    >
                    <select
                      v-model="pilihanPeranLogin"
                      class="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                    >
                      <option
                        v-for="item in daftarPeranLogin"
                        :key="item.value"
                        :value="item.value"
                      >
                        {{ item.label }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700"
                      >{{ isPeranNonAsnEmail ? 'Email Resmi (Penyedia Jasa / Konsultan)' : 'NIP Pegawai (ASN)' }}</label
                    >
                    <input
                      v-model="emailInput"
                      type="text"
                      class="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                      placeholder="pengawas.sda@karimunkab.go.id"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700"
                      >Kata Sandi</label
                    >
                    <input
                      v-model="passwordInput"
                      type="password"
                      class="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <p
                    v-if="authError"
                    class="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700"
                  >
                    {{ authError }}
                  </p>

                  <button
                    type="submit"
                    class="w-full rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 py-2.5 text-xs font-extrabold text-white shadow-md hover:from-sky-500 hover:to-blue-600 transition"
                    :disabled="loadingAuth"
                  >
                    {{ loadingAuth ? "Memproses..." : "Login JWT" }}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Drawer / Menu Burger Mobile (< md) -->
      <div
        v-if="menuBurgerTerbuka"
        class="mt-3 rounded-2xl border border-white/20 bg-slate-950/95 p-4 text-white shadow-2xl backdrop-blur-md md:hidden"
      >
        <div v-if="isAuthenticated" class="space-y-3">
          <div class="rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3">
            <div class="flex items-center gap-2">
              <span class="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse"></span>
              <span class="text-xs font-extrabold text-white break-words">
                {{ namaPengguna }}
              </span>
            </div>
            <div v-if="peranPengguna" class="mt-2">
              <span class="inline-block rounded bg-white/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-200">
                {{ peranPengguna }}
              </span>
            </div>
          </div>

          <button
            type="button"
            class="w-full rounded-xl border border-rose-300/40 bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-rose-500 transition"
            @click="handleLogoutBurger"
          >
            Keluar dari Sesi
          </button>
        </div>

        <div v-else class="space-y-3">
          <div class="flex items-center justify-between border-b border-white/15 pb-2">
            <div>
              <h3 class="text-xs font-extrabold uppercase tracking-wide text-white">
                Masuk Sesi e-Report
              </h3>
              <p class="text-[11px] text-sky-200/80">
                Hubungkan paket pekerjaan &amp; verifikasi
              </p>
            </div>
          </div>

          <form class="space-y-2.5" @submit.prevent="kirimLogin()">
            <div>
              <label class="block text-[11px] font-bold text-sky-100">Email / NIP</label>
              <input
                v-model="emailInput"
                type="text"
                class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                placeholder="pengawas.sda@karimunkab.go.id"
              />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-sky-100">Kata Sandi</label>
              <input
                v-model="passwordInput"
                type="password"
                class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
              />
            </div>

            <p
              v-if="authError"
              class="rounded-lg bg-rose-950/90 border border-rose-500/40 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200"
            >
              {{ authError }}
            </p>

            <button
              type="submit"
              class="w-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 py-2.5 text-xs font-black text-slate-950 shadow-md transition"
              :disabled="loadingAuth"
            >
              {{ loadingAuth ? "Memproses..." : "Login JWT" }}
            </button>
          </form>
        </div>
      </div>
    </div>
  </header>
</template>