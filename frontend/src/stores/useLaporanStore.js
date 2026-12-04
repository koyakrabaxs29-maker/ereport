// File: frontend/src/stores/useLaporanStore.js | Developer ID: Oultra29
import { reactive, computed } from 'vue';
import { apiRequestOultra29 } from '../services/apiClient';
import { useAuthStoreOultra29 } from './useAuthStore';

const state = reactive({
  daftarLaporan: [],
  loading: false,
  submitting: false,
  verifyingId: '',
  error: '',
  lastSuccessMessage: '',
});

export function useLaporanStoreOultra29() {
  const auth = useAuthStoreOultra29();

  const laporanMenungguVerifikasi = computed(() =>
    state.daftarLaporan.filter((lap) =>
      ['TERKIRIM', 'DITINJAU_PPTK', 'PERLU_PERBAIKAN'].includes(lap.statusVerifikasi),
    ),
  );

  const laporanDisetujui = computed(() =>
    state.daftarLaporan.filter((lap) =>
      ['DITINJAU_PPTK', 'DISETUJUI_PPK'].includes(lap.statusVerifikasi),
    ),
  );

  async function muatDaftarLaporan(filter = {}) {
    state.loading = true;
    state.error = '';
    try {
      const res = await apiRequestOultra29('/api/v1/laporan', {
        method: 'GET',
        query: {
          paketId: filter.paketId,
          kodeBidang:
            filter.kodeBidang && filter.kodeBidang !== 'SEMUA' ? filter.kodeBidang : undefined,
          statusVerifikasi: filter.statusVerifikasi,
        },
        token: auth.state.accessToken,
        baseUrl: auth.state.apiBaseUrl,
      });

      const rows = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      state.daftarLaporan = rows.map((lap) => ({
        ...lap,
        dokumentasi: Array.isArray(lap.dokumentasi) ? lap.dokumentasi : [],
      }));

      return state.daftarLaporan;
    } catch (err) {
      state.error = err instanceof Error ? err.message : 'Gagal memuat daftar laporan.';
      throw err;
    } finally {
      state.loading = false;
    }
  }

  async function unggahFotoDokumentasi(file, metadata = {}) {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata.kodeBidang) formData.append('kodeBidang', metadata.kodeBidang);
    if (metadata.paketId) formData.append('paketId', metadata.paketId);
    if (metadata.tahapProgres) formData.append('tahapProgres', metadata.tahapProgres);

    return apiRequestOultra29('/api/v1/dokumentasi/upload', {
      method: 'POST',
      body: formData,
      isMultipart: true,
      token: auth.state.accessToken,
      baseUrl: auth.state.apiBaseUrl,
    });
  }

  async function kirimLaporanBaru(payload) {
    state.submitting = true;
    state.error = '';
    state.lastSuccessMessage = '';
    try {
      const res = await apiRequestOultra29('/api/v1/laporan', {
        method: 'POST',
        body: payload,
        token: auth.state.accessToken,
        baseUrl: auth.state.apiBaseUrl,
      });

      state.lastSuccessMessage =
        res?.message || 'Laporan pekerjaan berhasil dikirim dan tersinkronisasi.';
      await muatDaftarLaporan({
        paketId: payload.paketId,
        kodeBidang: payload.kodeBidang,
      });
      return res;
    } catch (err) {
      state.error = err instanceof Error ? err.message : 'Gagal mengirim laporan pekerjaan.';
      throw err;
    } finally {
      state.submitting = false;
    }
  }

  async function verifikasiLaporan({
    laporanId,
    kodeBidang,
    statusVerifikasi,
    catatanVerifikator,
  }) {
    state.verifyingId = laporanId;
    state.error = '';
    state.lastSuccessMessage = '';
    try {
      const res = await apiRequestOultra29(
        `/api/v1/laporan/${encodeURIComponent(laporanId)}/verifikasi`,
        {
          method: 'PATCH',
          body: {
            kodeBidang,
            statusVerifikasi,
            catatanVerifikator,
          },
          token: auth.state.accessToken,
          baseUrl: auth.state.apiBaseUrl,
        },
      );

      state.lastSuccessMessage =
        res?.message || `Status verifikasi laporan diperbarui (${statusVerifikasi}).`;
      await muatDaftarLaporan({ kodeBidang });
      return res;
    } catch (err) {
      state.error = err instanceof Error ? err.message : 'Gagal memverifikasi laporan.';
      throw err;
    } finally {
      state.verifyingId = '';
    }
  }

  return {
    state,
    laporanMenungguVerifikasi,
    laporanDisetujui,
    muatDaftarLaporan,
    unggahFotoDokumentasi,
    kirimLaporanBaru,
    verifikasiLaporan,
  };
}