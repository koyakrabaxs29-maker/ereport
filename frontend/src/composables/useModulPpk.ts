// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Composable Ruang Kendali PPK (Kontrak, Pembantu PPTK & Approval)
// ============================================================================

import { computed, reactive, ref, watch, onMounted } from "vue";
import { useAuthStoreOultra29 } from "../stores/useAuthStore";
import { usePaketStoreOultra29 } from "../stores/usePaketStore";
import { useLaporanStoreOultra29 } from "../stores/useLaporanStore";
import { apiRequestOultra29 } from "../services/apiClient";

export const DEVELOPER_ID_OULTRA29 = "Oultra29";

export function useModulPpk(onDataUpdated: () => void) {
  const authStore = useAuthStoreOultra29();
  const paketStore = usePaketStoreOultra29();
  const laporanStore = useLaporanStoreOultra29();

  const submitting = ref(false);
  const deletingPengawasId = ref("");
  const pesanSukses = ref("");
  const pesanError = ref("");
  const daftarPengawasBidang = ref<any[]>([]);
  const catatanPpkMap = reactive<Record<string, string>>({});

  // Form untuk mengganti Pembantu PPTK / Pengawas Lapangan sekaligus pekerjaan yang diemban
  const formKendaliPpk = reactive({
    paketId: "",
    namaPaket: "",
    lokasiPekerjaan: "",
    nilaiKontrak: 0,
    pengawasUserId: "",
    pptkUserId: "",
    konsultanUserId: "",
    penyediaJasaUserId: "",
  });

  const userIdAktif = computed(
    () => authStore.state.user?.id || authStore.state.user?.sub || "",
  );

  // Paket yang berada di bawah kendali PPK aktif
  const daftarPaketPpk = computed(() => {
    const myId = userIdAktif.value;
    if (!myId || authStore.isPA.value || authStore.peranAktif.value === "KPA") {
      return paketStore.state.daftarPaket;
    }
    return paketStore.state.daftarPaket.filter(
      (p: any) => !p.ppkUserId || p.ppkUserId === myId,
    );
  });

  // Otomatis isi form saat paket dipilih
  watch(
    () => formKendaliPpk.paketId,
    (newId) => {
      const pkt = daftarPaketPpk.value.find((p: any) => p.id === newId);
      if (pkt) {
        formKendaliPpk.namaPaket = pkt.namaPaket || "";
        formKendaliPpk.lokasiPekerjaan = pkt.lokasiPekerjaan || "";
        formKendaliPpk.nilaiKontrak = Number(pkt.nilaiKontrak || 0);
        formKendaliPpk.pengawasUserId = pkt.pengawas?.id || "";
      }
    },
  );

  const totalNilaiKontrakPpk = computed(() =>
    daftarPaketPpk.value.reduce(
      (acc: number, p: any) => acc + Number(p.nilaiKontrak || 0),
      0,
    ),
  );

  // Daftar pengawas aktif untuk dropdown penugasan
  const daftarPengawasAktif = computed(() =>
    daftarPengawasBidang.value.filter((u: any) => u.isActive),
  );

  // Laporan yang sudah ditinjau PPTK dan menunggu pengesahan akhir PPK
  const laporanMenungguApprovalPpk = computed(() =>
    laporanStore.state.daftarLaporan.filter(
      (lap: any) => lap.statusVerifikasi === "DITINJAU_PPTK",
    ),
  );

  // Laporan yang sudah disahkan final oleh PPK
  const laporanDisahkanPpk = computed(() =>
    laporanStore.state.daftarLaporan.filter(
      (lap: any) => lap.statusVerifikasi === "DISETUJUI_PPK",
    ),
  );

  async function muatPengawasBidang() {
    if (!authStore.isAuthenticated.value) return;
    try {
      const res = await apiRequestOultra29("/api/users?peranKode=PENGAWAS_LAPANGAN", {
        method: "GET",
        token: authStore.state.accessToken,
        baseUrl: authStore.state.apiBaseUrl,
      });
      const list = Array.isArray(res?.data) ? res.data : [];
      daftarPengawasBidang.value = list;
    } catch (err: any) {
      pesanError.value =
        err?.message || "Gagal memuat daftar Pembantu PPTK / Pengawas Lapangan.";
    }
  }

  async function simpanPerubahanPekerjaanDanPengawas() {
    pesanSukses.value = "";
    pesanError.value = "";
    submitting.value = true;
    try {
      const res = await apiRequestOultra29(
        `/api/paket/${encodeURIComponent(formKendaliPpk.paketId)}/kendali-ppk`,
        {
          method: "PATCH",
          body: {
            namaPaket: formKendaliPpk.namaPaket,
            lokasiPekerjaan: formKendaliPpk.lokasiPekerjaan,
            nilaiKontrak: Number(formKendaliPpk.nilaiKontrak || 0),
            pengawasUserId: formKendaliPpk.pengawasUserId,
            pptkUserId: formKendaliPpk.pptkUserId,
            konsultanUserId: formKendaliPpk.konsultanUserId,
            penyediaJasaUserId: formKendaliPpk.penyediaJasaUserId,
          },
          token: authStore.state.accessToken,
          baseUrl: authStore.state.apiBaseUrl,
        },
      );
      pesanSukses.value =
        res?.message ||
        "Pembantu PPTK / Pengawas dan pekerjaan yang diemban berhasil diperbarui.";
      await paketStore.muatDaftarPaket(authStore.bidangAktif.value);
      onDataUpdated();
    } catch (err: any) {
      pesanError.value =
        err?.message || "Gagal memperbarui pekerjaan & Pembantu PPTK.";
    } finally {
      submitting.value = false;
    }
  }

  async function hapusAkunPembantuPptk(pengawas: any) {
    const konfirmasi = window.confirm(
      `Apakah Anda yakin ingin menghapus akun Pembantu PPTK / Pengawas Lapangan:\n${pengawas.namaLengkap} (NIP. ${pengawas.nip})?`,
    );
    if (!konfirmasi) return;

    pesanSukses.value = "";
    pesanError.value = "";
    deletingPengawasId.value = pengawas.id;

    try {
      const res = await apiRequestOultra29(
        `/api/users/${encodeURIComponent(pengawas.id)}`,
        {
          method: "DELETE",
          token: authStore.state.accessToken,
          baseUrl: authStore.state.apiBaseUrl,
        },
      );
      pesanSukses.value =
        res?.message ||
        `Akun Pembantu PPTK (${pengawas.namaLengkap}) berhasil dihapus.`;
      await muatPengawasBidang();
      await paketStore.muatDaftarPaket(authStore.bidangAktif.value);
      onDataUpdated();
    } catch (err: any) {
      pesanError.value =
        err?.message || "Gagal menghapus akun Pembantu PPTK / Pengawas Lapangan.";
    } finally {
      deletingPengawasId.value = "";
    }
  }

  async function nonaktifkanAkunPembantuPptk(pengawas: any) {
    pesanSukses.value = "";
    pesanError.value = "";
    deletingPengawasId.value = pengawas.id;
    try {
      const res = await apiRequestOultra29(
        `/api/users/${encodeURIComponent(pengawas.id)}/status`,
        {
          method: "PATCH",
          body: { isActive: !pengawas.isActive },
          token: authStore.state.accessToken,
          baseUrl: authStore.state.apiBaseUrl,
        },
      );
      pesanSukses.value =
        res?.message || "Status akun Pembantu PPTK berhasil diperbarui.";
      await muatPengawasBidang();
    } catch (err: any) {
      pesanError.value =
        err?.message || "Gagal mengubah status akun Pembantu PPTK.";
    } finally {
      deletingPengawasId.value = "";
    }
  }

  function isLaporanMingguanKemajuanDiAccPptk(lap: any): boolean {
    const jenis = String(lap?.jenisLaporan || "").toUpperCase();
    const spec =
      lap?.dataTemplateSpesifik && typeof lap.dataTemplateSpesifik === "object"
        ? lap.dataTemplateSpesifik
        : {};
    const asli = String(spec.jenisTemplateAsli || spec.jenisTemplate || "").toUpperCase();
    const isKemajuanMingguan =
      jenis === "MINGGUAN_BOBOT" ||
      asli === "LAPORAN_MINGGUAN" ||
      asli === "LAPORAN_PERKEMBANGAN_KEGIATAN";
    if (!isKemajuanMingguan) return false;
    const wf = spec.tteWorkflow && typeof spec.tteWorkflow === "object" ? spec.tteWorkflow : {};
    const verPptk =
      spec.verifikasiPptk && typeof spec.verifikasiPptk === "object" ? spec.verifikasiPptk : {};
    return (
      Boolean(wf.ttePptk) ||
      verPptk.status === "DISETUJUI" ||
      lap?.statusVerifikasi === "DISETUJUI_PPK"
    );
  }

  function cekPrasyaratAccPptkUntukPpk(lap: any): {
    terpenuhi: boolean;
    pesan: string;
  } {
    const jenis = String(lap?.jenisLaporan || "").toUpperCase();
    const spec =
      lap?.dataTemplateSpesifik && typeof lap.dataTemplateSpesifik === "object"
        ? lap.dataTemplateSpesifik
        : {};
    const asli = String(spec.jenisTemplateAsli || spec.jenisTemplate || "").toUpperCase();
    const butuhAccKemajuan =
      jenis === "BULANAN" ||
      asli === "LAPORAN_BULANAN" ||
      asli === "TIME_SCHEDULE" ||
      asli === "LAPORAN_PENGENDALIAN_EVALUASI";

    if (!butuhAccKemajuan) {
      return { terpenuhi: true, pesan: "" };
    }

    const paketId = String(lap?.paketId || lap?.paket?.id || "");
    const adaAcc = (laporanStore.state.daftarLaporan || []).some(
      (item: any) =>
        String(item?.paketId || item?.paket?.id || "") === paketId &&
        isLaporanMingguanKemajuanDiAccPptk(item),
    );

    if (adaAcc) {
      return { terpenuhi: true, pesan: "" };
    }

    return {
      terpenuhi: false,
      pesan:
        "Menunggu ACC PPTK pada Laporan Mingguan Kemajuan Pekerjaan paket ini sebelum PPK dapat menandatangani Laporan Bulanan / Time Schedule.",
    };
  }

  async function prosesApprovalAkhirPpk(
    laporan: any,
    statusVerifikasi: "DISETUJUI" | "REVISI",
  ) {
    pesanSukses.value = "";
    pesanError.value = "";
    if (statusVerifikasi === "DISETUJUI") {
      const cek = cekPrasyaratAccPptkUntukPpk(laporan);
      if (!cek.terpenuhi) {
        pesanError.value = cek.pesan;
        return;
      }
    }
    if (statusVerifikasi === "DISETUJUI") {
      const cek = cekPrasyaratAccPptkUntukPpk(laporan);
      if (!cek.terpenuhi) {
        pesanError.value = cek.pesan;
        return;
      }
    }
    const catatan = (catatanPpkMap[laporan.id] || "").trim();
    const namaPpk =
      authStore.state.user?.namaLengkap || "Pejabat Pembuat Komitmen";

    try {
      await laporanStore.verifikasiLaporan({
        laporanId: laporan.id,
        kodeBidang: String(
          laporan.kodeBidang || authStore.bidangAktif.value || "SDA",
        ).toUpperCase(),
        statusVerifikasi,
        catatanVerifikator:
          catatan ||
          (statusVerifikasi === "DISETUJUI"
            ? `Disahkan Final oleh PPK (${namaPpk}) - ${DEVELOPER_ID_OULTRA29}`
            : `Dikembalikan PPK (${namaPpk}) untuk perbaikan dokumen teknis.`),
          tahapAlur: "PPK_MENGETAHUI",
          tandaTanganKonsultan: false,
      });
      pesanSukses.value =
        statusVerifikasi === "DISETUJUI"
          ? "Laporan berhasil disahkan secara final oleh PPK (DISETUJUI_PPK)."
          : "Laporan dikembalikan untuk revisi teknis.";
      onDataUpdated();
    } catch (err: any) {
      pesanError.value =
        err?.message || "Gagal memproses persetujuan akhir PPK.";
    }
  }

  function formatRupiah(nominal: number | string): string {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(nominal || 0));
  }

  onMounted(async () => {
    await muatPengawasBidang();
  });

  return {
    authStore,
    laporanStore,
    submitting,
    deletingPengawasId,
    pesanSukses,
    pesanError,
    daftarPaketPpk,
    totalNilaiKontrakPpk,
    daftarPengawasBidang,
    daftarPengawasAktif,
    formKendaliPpk,
    laporanMenungguApprovalPpk,
    laporanDisahkanPpk,
    catatanPpkMap,
    simpanPerubahanPekerjaanDanPengawas,
    hapusAkunPembantuPptk,
    nonaktifkanAkunPembantuPptk,
    prosesApprovalAkhirPpk,
    cekPrasyaratAccPptkUntukPpk,
    formatRupiah,
  };
}
