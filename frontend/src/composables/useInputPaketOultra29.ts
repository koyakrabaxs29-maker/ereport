// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Composable Input Pekerjaan KPA & Penugasan Pengawas
// ============================================================================

import { ref, reactive, computed, onMounted } from "vue";
import { useAuthStoreOultra29 } from "../stores/useAuthStore";
import { usePaketStoreOultra29 } from "../stores/usePaketStore";
import { apiRequestOultra29 } from "../services/apiClient";

export const DEVELOPER_ID_OULTRA29 = "Oultra29";

export function useInputPaketOultra29(onPaketUpdated: () => void) {
  const authStore = useAuthStoreOultra29();
  const paketStore = usePaketStoreOultra29();

  const submitting = ref(false);
  const pesanSukses = ref("");
  const pesanError = ref("");
  const daftarPersonilBidang = ref<any[]>([]);

  const formKpa = reactive({
    kodePaket: "",
    namaPaket: "",
    lokasiPekerjaan: "",
    tahunAnggaran: 2026,
    nilaiKontrak: 0,
    ppkUserId: "",
    pptkUserId: "",
    namaPenyediaJasa: "",
    namaKonsultanPengawas: "",
  });

  const formPenugasanLapangan = reactive({
    paketId: "",
    pengawasUserId: "",
  });

  const isKpa = computed(() => authStore.peranAktif.value === "KPA");
  const isPpkAtauPptk = computed(() =>
    ["PPK", "PPTK"].includes(authStore.peranAktif.value),
  );

  const daftarPpkBidang = computed(() =>
    daftarPersonilBidang.value.filter(
      (u) => u.isActive && u.peranKode === "PPK",
    ),
  );

  const daftarPptkBidang = computed(() =>
    daftarPersonilBidang.value.filter(
      (u) => u.isActive && u.peranKode === "PPTK",
    ),
  );

  const daftarPengawasBidang = computed(() =>
    daftarPersonilBidang.value.filter(
      (u) =>
        u.isActive &&
        (u.peranKode === "PENGAWAS_LAPANGAN" || u.peranKode === "PENGAWAS"),
    ),
  );

  const daftarPaketTanggungJawab = computed(() => {
    const myId = authStore.state.user?.id || authStore.state.user?.sub;
    const peran = authStore.peranAktif.value;
    if (!myId) return paketStore.state.daftarPaket;
    if (peran === "PPK") {
      return paketStore.state.daftarPaket.filter(
        (p: any) => !p.ppkUserId || p.ppkUserId === myId,
      );
    }
    if (peran === "PPTK") {
      return paketStore.state.daftarPaket.filter(
        (p: any) => !p.pptkUserId || p.pptkUserId === myId,
      );
    }
    return paketStore.state.daftarPaket;
  });

  async function muatPersonilBidang() {
    if (!authStore.isAuthenticated.value) return;
    try {
      const res = await apiRequestOultra29("/api/users", {
        method: "GET",
        token: authStore.state.accessToken,
        baseUrl: authStore.state.apiBaseUrl,
      });
      daftarPersonilBidang.value = Array.isArray(res?.data) ? res.data : [];
    } catch (err: any) {
      pesanError.value = err?.message || "Gagal memuat daftar personil bidang.";
    }
  }

  async function simpanPekerjaanKpa() {
    pesanSukses.value = "";
    pesanError.value = "";
    submitting.value = true;
    try {
      const res = await apiRequestOultra29("/api/paket/manual", {
        method: "POST",
        body: {
          kodePaket: formKpa.kodePaket.trim(),
          namaPaket: formKpa.namaPaket.trim(),
          lokasiPekerjaan: formKpa.lokasiPekerjaan.trim() || undefined,
          tahunAnggaran: Number(formKpa.tahunAnggaran),
          nilaiKontrak: Number(formKpa.nilaiKontrak),
          ppkUserId: formKpa.ppkUserId,
          pptkUserId: formKpa.pptkUserId,
          namaPenyediaJasa: formKpa.namaPenyediaJasa.trim() || undefined,
          namaKonsultanPengawas: formKpa.namaKonsultanPengawas.trim() || undefined,
        },
        token: authStore.state.accessToken,
        baseUrl: authStore.state.apiBaseUrl,
      });

      pesanSukses.value =
        res?.message ||
        "Judul pekerjaan berhasil diinput dan ditugaskan ke PPK & PPTK.";
      formKpa.kodePaket = "";
      formKpa.namaPaket = "";
      formKpa.lokasiPekerjaan = "";
      formKpa.nilaiKontrak = 0;
      formKpa.ppkUserId = "";
      formKpa.pptkUserId = "";
      formKpa.namaPenyediaJasa = "";
      formKpa.namaKonsultanPengawas = "";

      await paketStore.muatDaftarPaket(authStore.bidangAktif.value);
      onPaketUpdated();
    } catch (err: any) {
      pesanError.value =
        err?.message || "Gagal menyimpan input pekerjaan manual.";
    } finally {
      submitting.value = false;
    }
  }

  async function tetapkanPengawasLapangan() {
    pesanSukses.value = "";
    pesanError.value = "";
    submitting.value = true;
    try {
      const res = await apiRequestOultra29(
        `/api/paket/${encodeURIComponent(formPenugasanLapangan.paketId)}/assign-pengawas`,
        {
          method: "PATCH",
          body: {
            pengawasUserId: formPenugasanLapangan.pengawasUserId,
          },
          token: authStore.state.accessToken,
          baseUrl: authStore.state.apiBaseUrl,
        },
      );

      pesanSukses.value =
        res?.message || "Pembantu PPTK / Pengawas Lapangan berhasil ditetapkan.";
      formPenugasanLapangan.paketId = "";
      formPenugasanLapangan.pengawasUserId = "";

      await paketStore.muatDaftarPaket(authStore.bidangAktif.value);
      onPaketUpdated();
    } catch (err: any) {
      pesanError.value =
        err?.message || "Gagal menetapkan Pembantu PPTK / Pengawas Lapangan.";
    } finally {
      submitting.value = false;
    }
  }

  onMounted(async () => {
    await muatPersonilBidang();
    await paketStore.muatDaftarPaket(
      authStore.isPA.value ? "SEMUA" : authStore.bidangAktif.value,
    );
  });

  return {
    authStore,
    paketStore,
    submitting,
    pesanSukses,
    pesanError,
    formKpa,
    formPenugasanLapangan,
    isKpa,
    isPpkAtauPptk,
    daftarPpkBidang,
    daftarPptkBidang,
    daftarPengawasBidang,
    daftarPaketTanggungJawab,
    simpanPekerjaanKpa,
    tetapkanPengawasLapangan,
  };
}
