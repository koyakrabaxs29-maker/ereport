// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Composable Manajemen Akun, RBAC & Isolasi Bidang
// ============================================================================

import { ref, reactive, computed, onMounted } from 'vue';
import { useAuthStoreOultra29 } from '../stores/useAuthStore';
import { apiRequestOultra29 } from '../services/apiClient';

export const DEVELOPER_ID_OULTRA29 = 'Oultra29';

export const DAFTAR_BIDANG_AKUN = [
  { kode: 'BM', nama: 'Bidang Bina Marga' },
  { kode: 'BK', nama: 'Bidang Bina Konstruksi' },
  { kode: 'CK', nama: 'Bidang Cipta Karya' },
  { kode: 'SDA', nama: 'Bidang Sumber Daya Air' },
  { kode: 'TR', nama: 'Bidang Tata Ruang' },
];

export function useManajemenAkunOultra29() {
  const authStore = useAuthStoreOultra29();

  const loading = ref(false);
  const submitting = ref(false);
  const pesanSukses = ref('');
  const pesanError = ref('');
  const pesanErrorPopup = ref('');
  const daftarPengguna = ref<any[]>([]);

  // State Popup Aksi saat Nama Lengkap diklik
  const popupAkunTerpilih = ref<any | null>(null);
  const modePopup = ref<'MENU' | 'EDIT' | 'KONFIRMASI_DELETE'>('MENU');

  const form = reactive({
    nip: '',
    namaLengkap: '',
    peranKode: '',
    kodeBidang: '',
    password: '',
  });

  const formEdit = reactive({
    id: '',
    nip: '',
    namaLengkap: '',
    peranKode: '',
    kodeBidang: 'BM',
    isActive: true,
    passwordBaru: '',
  });

  const bolehKelolaAkun = computed(() =>
    ['PA', 'KPA'].includes(authStore.peranAktif.value),
  );

  const opsiPeranTersedia = computed(() => {
    if (authStore.peranAktif.value === 'PA') {
      return [{ value: 'KPA', label: 'KPA (Kepala Bidang)' }];
    }
    if (authStore.peranAktif.value === 'KPA') {
      return [
        { value: 'PPK', label: 'PPK (Pejabat Pembuat Komitmen)' },
        { value: 'PPTK', label: 'PPTK (Pejabat Pelaksana Teknis Kegiatan)' },
        { value: 'PENGAWAS_LAPANGAN', label: 'Pembantu PPTK / Pengawas Lapangan' },
      ];
    }
    return [];
  });

  function resetForm() {
    form.nip = '';
    form.namaLengkap = '';
    form.peranKode = opsiPeranTersedia.value[0]?.value ?? '';
    form.kodeBidang = authStore.isPA.value ? 'BM' : authStore.bidangAktif.value;
    form.password = '';
  }

  function bukaPopupMenuAkun(userItem: any) {
    pesanErrorPopup.value = '';
    popupAkunTerpilih.value = userItem;
    modePopup.value = 'MENU';
  }

  function tutupPopupMenu() {
    popupAkunTerpilih.value = null;
    modePopup.value = 'MENU';
    formEdit.passwordBaru = '';
  }

  function masukModeEdit() {
    if (!popupAkunTerpilih.value) return;
    const u = popupAkunTerpilih.value;
    formEdit.id = u.id;
    formEdit.nip = u.nip;
    formEdit.namaLengkap = u.namaLengkap;
    formEdit.peranKode = u.peranKode;
    formEdit.kodeBidang = u.bidang?.kodeBidang || authStore.bidangAktif.value || 'BM';
    formEdit.isActive = Boolean(u.isActive);
    formEdit.passwordBaru = '';
    modePopup.value = 'EDIT';
  }

  async function muatDaftarAkun() {
    if (!authStore.isAuthenticated.value) return;
    loading.value = true;
    try {
      const res = await apiRequestOultra29('/api/users', {
        method: 'GET',
        token: authStore.state.accessToken,
        baseUrl: authStore.state.apiBaseUrl,
      });
      daftarPengguna.value = Array.isArray(res?.data) ? res.data : [];
    } catch (err: any) {
      pesanError.value = err?.message || 'Gagal memuat daftar akun bidang.';
    } finally {
      loading.value = false;
    }
  }

  async function daftarkanAkunBaru() {
    pesanSukses.value = '';
    pesanError.value = '';
    submitting.value = true;
    try {
      const payload: Record<string, string> = {
        nip: form.nip.replace(/\s+/g, ''),
        namaLengkap: form.namaLengkap.trim(),
        peranKode: form.peranKode,
        kodeBidang: authStore.isPA.value ? form.kodeBidang : authStore.bidangAktif.value,
        password: form.password,
      };

      const res = await apiRequestOultra29('/api/auth/register', {
        method: 'POST',
        body: payload,
        token: authStore.state.accessToken,
        baseUrl: authStore.state.apiBaseUrl,
      });

      pesanSukses.value = res?.message || 'Akun berhasil didaftarkan.';
      resetForm();
      await muatDaftarAkun();
    } catch (err: any) {
      pesanError.value = err?.message || 'Gagal mendaftarkan akun pengguna.';
    } finally {
      submitting.value = false;
    }
  }

  async function simpanPerubahanAkun() {
    pesanSukses.value = '';
    pesanError.value = '';
    pesanErrorPopup.value = '';
    submitting.value = true;
    try {
      const payload: Record<string, unknown> = {
        nip: formEdit.nip.replace(/\s+/g, ''),
        namaLengkap: formEdit.namaLengkap.trim(),
        isActive: formEdit.isActive,
      };

      if (authStore.isPA.value && formEdit.peranKode === 'KPA') {
        payload.kodeBidang = formEdit.kodeBidang;
      }

      if (formEdit.passwordBaru.trim().length > 0) {
        payload.passwordBaru = formEdit.passwordBaru.trim();
      }

      const res = await apiRequestOultra29(`/api/users/${encodeURIComponent(formEdit.id)}`, {
        method: 'PATCH',
        body: payload,
        token: authStore.state.accessToken,
        baseUrl: authStore.state.apiBaseUrl,
      });

      pesanSukses.value = res?.message || 'Data akun berhasil diperbarui.';
      if (
        authStore.state.user &&
        (authStore.state.user.id === formEdit.id || authStore.state.user.sub === formEdit.id)
      ) {
        authStore.state.user.namaLengkap = formEdit.namaLengkap.trim();
        authStore.state.user.nip = formEdit.nip.replace(/\s+/g, '');
      }
      tutupPopupMenu();
      await muatDaftarAkun();
    } catch (err: any) {
      pesanErrorPopup.value = err?.message || 'Gagal menyimpan perubahan akun.';
    } finally {
      submitting.value = false;
    }
  }

  async function hapusAkunTerpilih() {
    if (!popupAkunTerpilih.value) return;
    pesanSukses.value = '';
    pesanError.value = '';
    submitting.value = true;
    try {
      const targetId = popupAkunTerpilih.value.id;
      const res = await apiRequestOultra29(`/api/users/${encodeURIComponent(targetId)}`, {
        method: 'DELETE',
        token: authStore.state.accessToken,
        baseUrl: authStore.state.apiBaseUrl,
      });

      pesanSukses.value = res?.message || 'Akun berhasil dihapus.';
      tutupPopupMenu();
      await muatDaftarAkun();
    } catch (err: any) {
      pesanError.value = err?.message || 'Gagal menghapus akun pengguna.';
      tutupPopupMenu();
    } finally {
      submitting.value = false;
    }
  }

  onMounted(async () => {
    resetForm();
    await muatDaftarAkun();
  });

  return {
    authStore,
    loading,
    submitting,
    pesanSukses,
    pesanError,
    pesanErrorPopup,
    daftarPengguna,
    popupAkunTerpilih,
    modePopup,
    form,
    formEdit,
    bolehKelolaAkun,
    opsiPeranTersedia,
    bukaPopupMenuAkun,
    tutupPopupMenu,
    masukModeEdit,
    daftarkanAkunBaru,
    simpanPerubahanAkun,
    hapusAkunTerpilih,
  };
}
