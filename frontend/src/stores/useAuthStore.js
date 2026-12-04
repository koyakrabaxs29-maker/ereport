// File: frontend/src/stores/useAuthStore.js | Developer ID: Oultra29
import { reactive, computed } from 'vue';
import {
  apiRequestOultra29,
  getStoredTokenOultra29,
  getStoredUserOultra29,
  setStoredSessionOultra29,
  resolveBaseUrlOultra29,
} from '../services/apiClient';

const state = reactive({
  apiBaseUrl: resolveBaseUrlOultra29(),
  accessToken: getStoredTokenOultra29(),
  user: getStoredUserOultra29(),
  loading: false,
  error: '',
});

export function useAuthStoreOultra29() {
  const isAuthenticated = computed(() => Boolean(state.accessToken));

  const peranAktif = computed(() =>
    String(state.user?.role || state.user?.peran || state.user?.peranKode || 'PENGAWAS').toUpperCase(),
  );

  const isPA = computed(() => peranAktif.value === 'PA');

  const bidangAktif = computed(() => {
    const rawKode =
      state.user?.bidang?.kode ||
      state.user?.bidang?.kodeBidang ||
      state.user?.kodeBidang ||
      state.user?.bidangKode ||
      '';
    return String(rawKode || 'SDA').toUpperCase();
  });

  async function login(emailOrNip, password) {
    state.loading = true;
    state.error = '';
    try {
      const bersih = String(emailOrNip ?? '').trim();
      const payload = bersih.includes('@')
        ? { email: bersih, nip: bersih, identifier: bersih, password }
        : { nip: bersih, identifier: bersih, password };

      let res;
      try {
        res = await apiRequestOultra29('/api/auth/login', {
          method: 'POST',
          body: payload,
          baseUrl: state.apiBaseUrl,
        });
      } catch {
        res = await apiRequestOultra29('/api/v1/auth/login', {
          method: 'POST',
          body: payload,
          baseUrl: state.apiBaseUrl,
        });
      }

      const dataObj = res?.data ?? res;
      const token = dataObj?.accessToken || dataObj?.token || res?.accessToken || '';
      const rawUser = dataObj?.user || res?.user || {
        nip: emailOrNip,
        namaLengkap: 'Pengguna DPUPR Karimun',
        peranKode: 'PENGAWAS_LAPANGAN',
        kodeBidang: 'SDA',
      };

      const kodeBidangNormal = String(
        rawUser?.bidang?.kode ||
          rawUser?.bidang?.kodeBidang ||
          rawUser?.kodeBidang ||
          rawUser?.bidangKode ||
          '',
      ).toUpperCase();

      const peranTerdeteksi = String(
        rawUser.role || rawUser.peran || rawUser.peranKode || 'PENGAWAS_LAPANGAN',
      ).toUpperCase();

      const user = {
        ...rawUser,
        role: peranTerdeteksi,
        peran: peranTerdeteksi,
        peranKode: peranTerdeteksi,
        kodeBidang: kodeBidangNormal || 'SDA',
        bidangKode: kodeBidangNormal || 'SDA',
      };

      if (!token) {
        throw new Error('Token JWT tidak diterima dari server autentikasi.');
      }

      state.accessToken = token;
      state.user = user;
      setStoredSessionOultra29(token, user);
      return { token, user };
    } catch (err) {
      state.error = err instanceof Error ? err.message : 'Gagal login ke e-Report.';
      throw err;
    } finally {
      state.loading = false;
    }
  }

  async function masukModePenyediaJasa(namaPenyedia = 'Penyedia Jasa (PT/CV)', kodeBidang = '') {
    state.loading = true;
    state.error = '';
    try {
      const targetBidang = String(kodeBidang || bidangAktif.value || 'SDA').toUpperCase();
      let token = state.accessToken || getStoredTokenOultra29() || '';
      if (!token) {
        token = `penyedia-jasa-session-Oultra29-${Date.now()}`;
      }
      const userPenyedia = {
        id: 'penyedia-jasa-Oultra29',
        namaLengkap: namaPenyedia,
        nama: namaPenyedia,
        role: 'PENYEDIA_JASA',
        peranKode: 'PENYEDIA_JASA',
        kodeBidang: targetBidang,
        bidangKode: targetBidang,
      };
      state.accessToken = token;
      state.user = userPenyedia;
      setStoredSessionOultra29(token, userPenyedia);
      return { token, user: userPenyedia };
    } finally {
      state.loading = false;
    }
  }

  function logout() {
    state.accessToken = '';
    state.user = null;
    state.error = '';
    setStoredSessionOultra29('', null);
  }

  return {
    state,
    isAuthenticated,
    isPA,
    peranAktif,
    bidangAktif,
    login,
    masukModePenyediaJasa,
    logout,
  };
}

