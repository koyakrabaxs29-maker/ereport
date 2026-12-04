<!-- File: frontend/src/views/PaketWorkspaceView.vue -->
<!-- Developer ID: Oultra29 | Orkestrator Ruang Kerja Modular e-Report DPUPR Karimun -->
<script setup lang="ts">
import RoleAdaptiveHeader from '../components/shared/RoleAdaptiveHeader.vue';
import MobileNavBar from '../layouts/MobileNavBar.vue';
import WorkspaceSummaryCards from '../components/shared/WorkspaceSummaryCards.vue';
import WorkspaceFilterAndNav from '../components/shared/WorkspaceFilterAndNav.vue';
import PanelRingkasanPA from '../components/pa/PanelRingkasanPA.vue';
import FormLaporanDPUPR from '../components/shared/FormLaporanDPUPR.vue';
import TemplateLaporanHarian from '../components/templates/TemplateLaporanHarian.vue';
import PembantuPptkAssignmentBar from '../components/pembantu-pptk/PembantuPptkAssignmentBar.vue';
import PanelVerifikasiPPTK from '../components/pptk/PanelVerifikasiPPTK.vue';
import PanelManajemenAkun from '../components/kpa/PanelManajemenAkun.vue';
import PanelInputPaketManual from '../components/kpa/PanelInputPaketManual.vue';
import PanelRuangKendaliPPK from '../components/ppk/PanelRuangKendaliPPK.vue';
import { computed, ref } from 'vue';
import { useWorkspaceRoleOultra29 } from '../composables/useWorkspaceRoleOultra29';

const DEVELOPER_ID_OULTRA29 = 'Oultra29';

const {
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
} = useWorkspaceRoleOultra29();

const jenisFormPembantuPptk = ref<'HARIAN' | 'FORM_DPUPR'>('HARIAN');
const riwayatLaporanHarianAktif = computed(() => {
  const list = Array.isArray(laporanStore?.state?.daftarLaporan)
    ? laporanStore.state.daftarLaporan
    : [];
  const aktifId = paketAktif?.value?.id;
  return list.filter((item: Record<string, unknown>) => {
    const jenisCocok = String(item?.jenisLaporan || item?.jenisTemplate || '')
      .toUpperCase()
      .includes('HARIAN');
    const paketCocok = !aktifId || !item?.paketId || String(item.paketId) === String(aktifId);
    return jenisCocok && paketCocok;
  });
});
</script>

<template>
  <div :data-dev-id="DEVELOPER_ID_OULTRA29" class="min-h-screen w-full pb-20">
    <!-- Hero Banner Full-Width -->
    <RoleAdaptiveHeader
      :jumlah-notifikasi="jumlahNotifikasi"
      :is-authenticated="authStore.isAuthenticated.value"
      :nama-pengguna="penggunaAktif.namaLengkap"
      :peran-pengguna="penggunaAktif.peranKode"
      :loading-auth="authStore.state.loading"
      :auth-error="authStore.state.error"
      @login="tanganiLoginHeader"
      @logout="tanganiLogoutHeader"
    />

    <!-- Konten Utama Full-Width -->
    <main class="w-full space-y-4 pt-5">
      <WorkspaceSummaryCards
        :total-paket="daftarPaket.length"
        :nama-paket-aktif="paketAktif?.namaPaket"
        :jumlah-notifikasi="jumlahNotifikasi"
        :jumlah-disetujui="jumlahDisetujui"
      />

      <WorkspaceFilterAndNav
        v-model:paket-terpilih-id="paketTerpilihId"
        :is-authenticated="authStore.isAuthenticated.value"
        :is-p-a="authStore.isPA.value"
        :daftar-bidang-tampil="daftarBidangTampil"
        :bidang-aktif="bidangAktif"
        :daftar-paket="daftarPaket"
        :pesan-status="pesanStatus"
        :mode-workspace="modeWorkspace"
        :jumlah-notifikasi="jumlahNotifikasi"
        :boleh-kirim-laporan="bolehKirimLaporan"
        :boleh-pantau-detail-laporan="bolehPantauDetailLaporan"
        :boleh-input-pekerjaan="bolehInputPekerjaan"
        :boleh-kelola-akun="bolehKelolaAkun"
        :boleh-kelola-p-p-k="bolehKelolaPPK"
        @pilih-bidang="pilihBidangTeknis"
        @sinkronkan="sinkronkanDataBackend"
        @ubah-mode="(m) => (modeWorkspace = m)"
      />

      <!-- Area Kerja Dinamis Sesuai Peran -->
      <div class="w-full">
        <PanelRingkasanPA
          v-if="modeWorkspace === 'RINGKASAN_PA' && authStore.isPA.value"
          :daftar-paket="paketStore.state.daftarPaket"
        />

        <template v-else-if="modeWorkspace === 'INPUT_LAPORAN' && bolehKirimLaporan">
          <PembantuPptkAssignmentBar
            :nama-pengguna="penggunaAktif.namaLengkap"
            :nip-pengguna="penggunaAktif.nip"
            :bidang-kode="paketAktif?.kodeBidang || (bidangAktif !== 'SEMUA' ? bidangAktif : penggunaAktif.bidangKode)"
            :daftar-paket="daftarPaket"
            :paket-terpilih-id="paketTerpilihId"
            :paket-aktif="paketAktif"
            :jumlah-laporan="laporanStore.state.daftarLaporan.length"
            :jumlah-menunggu="laporanStore.laporanMenungguVerifikasi.value.length"
            :jumlah-disetujui="jumlahDisetujui"
            @pilih-paket="(id) => (paketTerpilihId = id)"
            @buka-verifikasi="modeWorkspace = 'VERIFIKASI_PPTK'"
          />
<FormLaporanDPUPR
            :api-base-url="authStore.state.apiBaseUrl"
            :access-token="authStore.state.accessToken"
            :lock-bidang="!authStore.isPA.value && authStore.isAuthenticated.value"
            :default-kode-bidang="paketAktif?.kodeBidang || (bidangAktif !== 'SEMUA' ? bidangAktif : penggunaAktif.bidangKode)"
            :paket-aktif="paketAktif"
            :nama-pelapor="penggunaAktif.namaLengkap"
            :nip-pelapor="penggunaAktif.nip"
            :jabatan-pelapor="penggunaAktif.peranKode"
            @submitted="tanganiLaporanTerkirim"
          />
        </template>

        <PanelInputPaketManual
          v-else-if="modeWorkspace === 'INPUT_PEKERJAAN' && bolehInputPekerjaan"
          @paket-updated="sinkronkanDataBackend"
        />

        <PanelRuangKendaliPPK
          v-else-if="modeWorkspace === 'MODUL_PPK' && bolehKelolaPPK"
          @updated="sinkronkanDataBackend"
        />

        <PanelManajemenAkun
          v-else-if="modeWorkspace === 'MANAJEMEN_AKUN' && bolehKelolaAkun"
        />

        <PanelVerifikasiPPTK
          v-else
          :daftar-laporan="laporanStore.state.daftarLaporan"
          :kode-bidang-aktif="paketAktif?.kodeBidang || (bidangAktif !== 'SEMUA' ? bidangAktif : penggunaAktif.bidangKode)"
          :peran-verifikator="penggunaAktif.peranKode"
          :nama-verifikator="penggunaAktif.namaLengkap"
          :api-base-url="authStore.state.apiBaseUrl"
          :loading="laporanStore.state.loading"
          :verifying-id="laporanStore.state.verifyingId"
          :error-message="laporanStore.state.error"
          :success-message="laporanStore.state.lastSuccessMessage"
          @verifikasi="tanganiVerifikasiPPTK"
          @refresh="sinkronkanDataBackend"
        />
      </div>
    </main>

    <!-- Navigasi Mobile -->
    <MobileNavBar
      :peran-kode="penggunaAktif.peranKode"
      :tab-aktif="tabMobileAktif"
      :jumlah-notifikasi="jumlahNotifikasi"
      @pilih-tab="sinkronTabDenganNavigasiBawah"
    />
  </div>
</template>
 














