// File: frontend/src/stores/usePaketStore.js | Developer ID: Oultra29
import { reactive, computed } from 'vue';
import { apiRequestOultra29 } from '../services/apiClient';
import { useAuthStoreOultra29 } from './useAuthStore';

const state = reactive({
  daftarPaket: [],
  paketTerpilihId: '',
  filterKodeBidang: '',
  loading: false,
  error: '',
});

export function usePaketStoreOultra29() {
  const auth = useAuthStoreOultra29();

  const paketAktif = computed(
    () =>
      state.daftarPaket.find((item) => item.id === state.paketTerpilihId) ||
      state.daftarPaket[0] ||
      null,
  );

  async function muatDaftarPaket(kodeBidang) {
    state.loading = true;
    state.error = '';
    try {
      const targetBidang =
        kodeBidang !== undefined ? kodeBidang : state.filterKodeBidang || undefined;

      const res = await apiRequestOultra29('/api/paket', {
        method: 'GET',
        query: targetBidang && targetBidang !== 'SEMUA' ? { kodeBidang: targetBidang } : undefined,
        token: auth.state.accessToken,
        baseUrl: auth.state.apiBaseUrl,
      });

      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      state.daftarPaket = list.map((pkt) => ({
        id: String(pkt.id),
        kodePaket: String(pkt.kodePaket || pkt.id),
        namaPaket: String(pkt.namaPaket || ''),
        lokasiPekerjaan: String(pkt.lokasiPekerjaan || ''),
        kodeBidang: String(pkt.kodeBidang || 'SDA').toUpperCase(),
        bidangKode: String(pkt.kodeBidang || 'SDA').toUpperCase(),
        sipekakPaketId: pkt.sipekakPaketId || null,
        chainHash: pkt.chainHash || null,
      }));

      if (
        state.daftarPaket.length > 0 &&
        !state.daftarPaket.some((p) => p.id === state.paketTerpilihId)
      ) {
        state.paketTerpilihId = state.daftarPaket[0].id;
      }

      return state.daftarPaket;
    } catch (err) {
      state.error = err instanceof Error ? err.message : 'Gagal memuat daftar paket pekerjaan.';
      throw err;
    } finally {
      state.loading = false;
    }
  }

  function pilihPaket(paketId) {
    state.paketTerpilihId = paketId;
  }

  return {
    state,
    paketAktif,
    muatDaftarPaket,
    pilihPaket,
  };
}

