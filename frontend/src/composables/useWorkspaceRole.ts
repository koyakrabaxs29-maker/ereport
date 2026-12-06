// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Composable Orkestrasi Peran, Isolasi Bidang & Sinkronisasi
// ============================================================================

import { ref, computed, onMounted, watch } from 'vue';
import { useAuthStoreOultra29 } from '../stores/useAuthStore';
import { usePaketStoreOultra29 } from '../stores/usePaketStore';
import { useLaporanStoreOultra29 } from '../stores/useLaporanStore';

export const DAFTAR_BIDANG_WORKSPACE = [
  { kode: 'SEMUA', label: 'Semua Bidang Teknis', aktifClass: 'bg-slate-900 text-white border-slate-900 shadow-sm' },
  { kode: 'SDA', label: 'SDA • Sumber Daya Air', aktifClass: 'bg-gradient-to-r from-sky-500 to-cyan-600 text-white border-sky-500 shadow-sm' },
  { kode: 'BM', label: 'BM • Bina Marga', aktifClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-500 shadow-sm' },
  { kode: 'CK', label: 'CK • Cipta Karya', aktifClass: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-500 shadow-sm' },
  { kode: 'BK', label: 'BK • Bina Konstruksi', aktifClass: 'bg-gradient-to-r from-violet-500 to-purple-600 text-white border-violet-500 shadow-sm' },
  { kode: 'TR', label: 'TR • Tata Ruang', aktifClass: 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-rose-500 shadow-sm' },
];

export function tentukanModeDefaultPeran(peran: string): string {
  // Alur Oultra29: Penyedia Jasa membuat & mengirim ke Konsultan Pengawas -> kembali ke Penyedia Jasa -> dikirim ke Pembantu PPTK -> verifikasi berjenjang TTE (Pembantu PPTK -> PPTK -> PPK)
  if (peran === 'PA') return 'RINGKASAN_PA';
  if (peran === 'KPA') return 'INPUT_PEKERJAAN';
  if (peran === 'PPK') return 'MODUL_PPK';
  if (peran === 'PPTK') return 'VERIFIKASI_PPTK';
  if (['PENYEDIA_JASA', 'PENYEDIA'].includes(peran)) return 'INPUT_LAPORAN';
  if (['KONSULTAN_PENGAWAS', 'DIREKTUR_KONSULTAN_PENGAWAS', 'KONSULTAN', 'PENGAWAS_LAPANGAN', 'PEMBANTU_PPTK', 'PENGAWAS'].includes(peran)) {
    return 'VERIFIKASI_PPTK';
  }
  return 'VERIFIKASI_PPTK';
}

export function useWorkspaceRole() {
  const authStore = useAuthStoreOultra29();
  const paketStore = usePaketStoreOultra29();
  const laporanStore = useLaporanStoreOultra29();

  const penggunaAktif = computed(() => {
    const u = authStore.state.user;
    return {
      namaLengkap: u?.namaLengkap || u?.nama || 'Pengguna e-Report',
      nip: u?.nip || '',
      peranKode: authStore.peranAktif.value,
      bidangKode: authStore.bidangAktif.value,
    };
  });

  const modeWorkspace = ref<string>(tentukanModeDefaultPeran(penggunaAktif.value.peranKode));
  const bidangAktif = ref<string>('SEMUA');
  const tabMobileAktif = ref<string>('LAPORAN');
  const pesanStatus = ref<string>('');

  // Matriks Kewenangan RBAC
  const bolehInputPekerjaan = computed(() =>
    authStore.isAuthenticated.value &&
    String(penggunaAktif.value.peranKode || '').toUpperCase().includes('PPK'),
  );

  const bolehKirimLaporan = computed(() =>
    authStore.isAuthenticated.value &&
    ['KPA', 'PPK', 'PPTK', 'PENYEDIA_JASA', 'PENYEDIA'].includes(penggunaAktif.value.peranKode),
  );
  const bolehPantauDetailLaporan = computed(() => authStore.isAuthenticated.value && !authStore.isPA.value);

  const bolehKelolaAkun = computed(() =>
    authStore.isAuthenticated.value &&
    ['PA', 'KPA'].includes(penggunaAktif.value.peranKode),
  );

  const bolehKelolaPPK = computed(() =>
    authStore.isAuthenticated.value &&
    ['PPK', 'KPA', 'PA'].includes(penggunaAktif.value.peranKode),
  );

  const daftarBidangTampil = computed(() => {
    if (!authStore.isAuthenticated.value) {
      return DAFTAR_BIDANG_WORKSPACE.filter((b) => b.kode !== 'SEMUA');
    }
    if (authStore.isPA.value) {
      return DAFTAR_BIDANG_WORKSPACE;
    }
    return DAFTAR_BIDANG_WORKSPACE.filter((b) => b.kode === penggunaAktif.value.bidangKode);
  });

  const daftarPaket = computed(() => paketStore.state.daftarPaket);
  const paketTerpilihId = computed({
    get: () => paketStore.state.paketTerpilihId,
    set: (val: string) => paketStore.pilihPaket(val),
  });
  const paketAktif = computed<any>(() => paketStore.paketAktif.value);

  const jumlahNotifikasi = computed(
    () =>
      laporanStore.state.daftarLaporan.filter((item: any) => item.statusVerifikasi === 'TERKIRIM')
        .length,
  );

  const jumlahDisetujui = computed(
    () =>
      laporanStore.state.daftarLaporan.filter((item: any) =>
        ['DITINJAU_PPTK', 'DISETUJUI_PPK'].includes(item.statusVerifikasi),
      ).length,
  );

  async function sinkronkanDataBackend(gunakanFilterPaket = false) {
    if (!authStore.isAuthenticated.value) return;
    const filterBidang =
      bidangAktif.value && bidangAktif.value !== 'SEMUA'
        ? bidangAktif.value
        : penggunaAktif.value.bidangKode || 'SDA';

    try {
      await paketStore.muatDaftarPaket(filterBidang);
    } catch (err) {
      pesanStatus.value =
        err instanceof Error ? err.message : 'Gagal memuat daftar paket pekerjaan.';
    }

    try {
      const peran = penggunaAktif.value.peranKode;
      const isPemeriksaAtauVerifikator = [
        'KONSULTAN_PENGAWAS',
        'DIREKTUR_KONSULTAN_PENGAWAS',
        'KONSULTAN',
        'PENGAWAS',
        'PENGAWAS_LAPANGAN',
        'PEMBANTU_PPTK',
        'PPTK',
        'PPK',
        'KPA',
        'PA',
      ].includes(peran);

      await laporanStore.muatDaftarLaporan({
        paketId:
          gunakanFilterPaket && !isPemeriksaAtauVerifikator
            ? paketStore.state.paketTerpilihId || undefined
            : undefined,
        kodeBidang: filterBidang,
      });
    } catch (err) {
      pesanStatus.value =
        err instanceof Error ? err.message : 'Gagal menyinkronkan daftar laporan dari server.';
    }
  }

  async function pilihBidangTeknis(kode: string) {
    if (authStore.isAuthenticated.value && !authStore.isPA.value) {
      const bidangUser = penggunaAktif.value.bidangKode;
      if (kode !== bidangUser) {
        pesanStatus.value = `Akses dibatasi: Akun Anda terkunci pada Bidang ${bidangUser}.`;
        bidangAktif.value = bidangUser;
        return;
      }
    }
    bidangAktif.value = kode;
    await sinkronkanDataBackend();
  }

  async function tanganiLoginHeader({ email, password, peran }: { email: string; password: string; peran?: string }) {
    try {
      await authStore.login(email, password);
      if (peran && authStore.state?.user) { authStore.state.user.role = peran; authStore.state.user.peranKode = peran; }
      bidangAktif.value = authStore.isPA.value ? 'SEMUA' : penggunaAktif.value.bidangKode;
      pesanStatus.value = `Berhasil masuk sebagai ${penggunaAktif.value.namaLengkap} (${penggunaAktif.value.peranKode}).`;
      modeWorkspace.value = tentukanModeDefaultPeran(penggunaAktif.value.peranKode);
      await sinkronkanDataBackend();
    } catch (err) {
      pesanStatus.value = err instanceof Error ? err.message : 'Gagal login.';
    }
  }

  function tanganiLogoutHeader() {
    authStore.logout();
    pesanStatus.value = '';
  }

  async function tanganiLaporanTerkirim() {
    const isKonsultanPengawas = [
      'KONSULTAN_PENGAWAS',
      'DIREKTUR_KONSULTAN_PENGAWAS',
      'KONSULTAN',
      'PENGAWAS_LAPANGAN',
      'PENGAWAS',
    ].includes(String(penggunaAktif.value.peranKode || '').toUpperCase());

    pesanStatus.value = isKonsultanPengawas
      ? 'Laporan berhasil dikirim ke Pengguna Jasa'
      : 'Laporan berhasil dikirim ke Konsultan Pengawas';

    await sinkronkanDataBackend();
    if (bolehKirimLaporan.value) {
      modeWorkspace.value = 'INPUT_LAPORAN';
    }
  }

  async function tanganiVerifikasiPPTK(payload: any) {
    try {
      await laporanStore.verifikasiLaporan(payload);
      pesanStatus.value = `Laporan berhasil diperbarui dengan status ${payload.statusVerifikasi}.`;
    } catch (err) {
      pesanStatus.value = err instanceof Error ? err.message : 'Gagal memverifikasi laporan.';
    }
  }

  function sinkronTabDenganNavigasiBawah(tabId: string) {
    tabMobileAktif.value = tabId;
    if (tabId === 'DOKUMENTASI' || tabId === 'RINGKASAN') {
      modeWorkspace.value = authStore.isPA.value ? 'RINGKASAN_PA' : 'VERIFIKASI_PPTK';
    } else if (tabId === 'LAPORAN') {
      modeWorkspace.value = bolehKirimLaporan.value
        ? 'INPUT_LAPORAN'
        : tentukanModeDefaultPeran(penggunaAktif.value.peranKode);
    }
  }

  watch(paketTerpilihId, async (newPaketId) => {
    if (!authStore.isAuthenticated.value || !newPaketId) return;
    await laporanStore.muatDaftarLaporan({
      paketId: newPaketId,
      kodeBidang: paketAktif.value?.kodeBidang || penggunaAktif.value.bidangKode,
    });
  });

  watch(() => penggunaAktif.value.peranKode, (newPeran) => {
    if (newPeran) {
      modeWorkspace.value = tentukanModeDefaultPeran(newPeran);
    }
  }, { immediate: true });

  onMounted(async () => {
    if (authStore.isAuthenticated.value) {
      bidangAktif.value = authStore.isPA.value ? 'SEMUA' : penggunaAktif.value.bidangKode;
      modeWorkspace.value = tentukanModeDefaultPeran(penggunaAktif.value.peranKode);
      await sinkronkanDataBackend();
    }
  });

  return {
    authStore,
    paketStore,
    laporanStore,
    penggunaAktif,
    modeWorkspace,
    bidangAktif,
    tabMobileAktif,
    pesanStatus,
    bolehInputPekerjaan,
    bolehKirimLaporan,
    bolehPantauDetailLaporan,
    bolehKelolaAkun,
    bolehKelolaPPK,
    daftarBidangTampil,
    daftarPaket,
    paketTerpilihId,
    paketAktif,
    jumlahNotifikasi,
    jumlahDisetujui,
    sinkronkanDataBackend,
    pilihBidangTeknis,
    tanganiLoginHeader,
    tanganiLogoutHeader,
    tanganiLaporanTerkirim,
    tanganiVerifikasiPPTK,
    sinkronTabDenganNavigasiBawah,
  };
}




