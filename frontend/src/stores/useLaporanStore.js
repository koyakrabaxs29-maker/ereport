import { computed, reactive } from 'vue';
import { apiRequestOultra29 } from '../services/apiClient';
import { useAuthStoreOultra29 } from './useAuthStore';

// Developer ID: Oultra29 | Store laporan & verifikasi berjenjang DPUPR Karimun
function normalisasiBarisLaporan(rows) {
  const list = Array.isArray(rows) ? rows : [];
  return list.map((lap) => ({
    ...lap,
    dokumentasi: Array.isArray(lap.dokumentasi) ? lap.dokumentasi : [],
  }));
}

function ekstrakLaporanDariRespons(res) {
  if (!res || typeof res !== 'object') return null;
  if (res.data?.laporan && typeof res.data.laporan === 'object') return res.data.laporan;
  if (res.laporan && typeof res.laporan === 'object') return res.laporan;
  if (res.data && typeof res.data === 'object' && !Array.isArray(res.data) && res.data.id) {
    return res.data;
  }
  return null;
}

export function useLaporanStoreOultra29() {
  const auth = useAuthStoreOultra29();
  let fetchSeq = 0;

  const state = reactive({
    daftarLaporan: [],
    loading: false,
    submitting: false,
    verifyingId: '',
    error: '',
    lastSuccessMessage: '',
  });

  const laporanMenungguVerifikasi = computed(() =>
    state.daftarLaporan.filter((lap) =>
      ['TERKIRIM', 'MENUNGGU_VERIFIKASI', 'DITINJAU_KONSULTAN', 'DITINJAU_PPTK'].includes(
        lap.statusVerifikasi,
      ),
    ),
  );

  const laporanDisetujui = computed(() =>
    state.daftarLaporan.filter((lap) =>
      ['DITINJAU_PPTK', 'DISETUJUI_PPK'].includes(lap.statusVerifikasi),
    ),
  );

  function upsertLaporanLokal(laporanBaru) {
    if (!laporanBaru || !laporanBaru.id) return false;
    const normalized = normalisasiBarisLaporan([laporanBaru])[0];
    const idx = state.daftarLaporan.findIndex((item) => item.id === normalized.id);
    if (idx >= 0) {
      state.daftarLaporan[idx] = {
        ...state.daftarLaporan[idx],
        ...normalized,
      };
    } else {
      state.daftarLaporan.unshift(normalized);
    }
    return true;
  }

  async function muatDaftarLaporan(filter = {}) {
    const seq = ++fetchSeq;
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

      if (seq !== fetchSeq) {
        return state.daftarLaporan;
      }

      const rows = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      state.daftarLaporan = normalisasiBarisLaporan(rows);
      return state.daftarLaporan;
    } catch (err) {
      if (seq === fetchSeq) {
        state.error = err instanceof Error ? err.message : 'Gagal memuat daftar laporan.';
      }
      throw err;
    } finally {
      if (seq === fetchSeq) {
        state.loading = false;
      }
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
    if (state.submitting) return null;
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
      const laporanTersimpan = ekstrakLaporanDariRespons(res);
      if (!upsertLaporanLokal(laporanTersimpan)) {
        await muatDaftarLaporan({
          paketId: payload.paketId,
          kodeBidang: payload.kodeBidang,
        });
      }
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
    tahapAlur,
    tandaTanganKonsultan,
  }) {
    if (!laporanId || state.verifyingId === laporanId) return null;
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
            ...(tahapAlur ? { tahapAlur } : {}),
            ...(typeof tandaTanganKonsultan === 'boolean'
              ? { tandaTanganKonsultan }
              : {}),
          },
          token: auth.state.accessToken,
          baseUrl: auth.state.apiBaseUrl,
        },
      );

      state.lastSuccessMessage =
        res?.message || `Status verifikasi laporan diperbarui (${statusVerifikasi}).`;
      const laporanDiperbarui = ekstrakLaporanDariRespons(res);
      if (!upsertLaporanLokal(laporanDiperbarui)) {
        await muatDaftarLaporan({ kodeBidang });
      }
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
export const useLaporanStore = useLaporanStoreOultra29;
