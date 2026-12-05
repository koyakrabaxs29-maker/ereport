// File: frontend/src/composables/useTemplateLaporanHarianOultra29.ts
// Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun
import { computed, reactive, ref, watch } from 'vue';

export const DEVELOPER_ID_OULTRA29 = 'Oultra29';

export const DAFTAR_KEAHLIAN_DEFAULT = [
  'PELAKSANA',
  'MANDOR',
  'KEPALA TUKANG',
  'TUKANG BESI',
  'TUKANG BATU',
  'TUKANG KAYU',
  'TUKANG LAS',
  'PEKERJA',
];

export interface BarisTenagaHarianOultra29 {
  keahlian: string;
  jumlah: number;
}

export interface BarisBahanHarianOultra29 {
  uraian: string;
  masuk: string;
  diterima: string;
  ditolak: string;
}

export interface FormLaporanHarianOultra29 {
  catatanHariIni: string;
  pekerjaan: string;
  kegiatan: string;
  kontraktor: string;
  pelaksana: string;
  pengawasLapangan: string;
  tanggalLaporan: string;
  jamMulai: string;
  jamSelesai: string;
  cuaca: string;
  peralatanKerja: string;
  uraianPekerjaanHariIni: string;
  tenagaKerja: BarisTenagaHarianOultra29[];
  bahanBangunan: BarisBahanHarianOultra29[];
  namaPengawasLapanganTte: string;
  namaPelaksanaLapangan: string;
  namaDirekturPenyedia: string;
  namaInspektor: string;
  namaSupervisiEngineering: string;
  namaDirekturKonsultan: string;
  namaPembantuPptk: string;
  nipPembantuPptk: string;
}

export interface TemplateLaporanHarianPropsOultra29 {
  paket: Record<string, any>;
  riwayatHarian?: any[];
  bisaInput?: boolean;
  namaPembantuPptk?: string;
  nipPembantuPptk?: string;
}

export function buatBarisTenagaAwal(): BarisTenagaHarianOultra29[] {
  return DAFTAR_KEAHLIAN_DEFAULT.map((keahlian) => ({
    keahlian,
    jumlah: 0,
  }));
}

export function buatBarisBahanAwal(): BarisBahanHarianOultra29[] {
  return [
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
  ];
}

export function useTemplateLaporanHarianOultra29(
  props: TemplateLaporanHarianPropsOultra29,
  emit: (event: 'kirim-laporan', payload: Record<string, any>) => void,
) {
  const modeTampilan = ref<'FORM' | 'PRATINJAU'>('FORM');

  const form = reactive<FormLaporanHarianOultra29>({
    catatanHariIni: '',
    pekerjaan: '',
    kegiatan: '',
    kontraktor: '',
    pelaksana: '',
    pengawasLapangan: '',
    tanggalLaporan: new Date().toISOString().slice(0, 10),
    jamMulai: '08:00',
    jamSelesai: '16:00',
    cuaca: 'Cerah',
    peralatanKerja: '- Peralatan Tukang Lengkap\n- Molen',
    uraianPekerjaanHariIni: '',
    tenagaKerja: buatBarisTenagaAwal(),
    bahanBangunan: buatBarisBahanAwal(),
    namaPengawasLapanganTte: '',
    namaPelaksanaLapangan: '',
    namaDirekturPenyedia: '',
    namaInspektor: '',
    namaSupervisiEngineering: '',
    namaDirekturKonsultan: '',
    namaPembantuPptk: '',
    nipPembantuPptk: '',
  });

  watch(
    () => props.paket,
    (pkt) => {
      if (!pkt) return;
      form.pekerjaan = pkt.namaPaket || form.pekerjaan;
      form.kegiatan = pkt.namaKegiatan || pkt.kodePaket || form.kegiatan;
      form.kontraktor = pkt.penyediaJasa || pkt.kontraktor || form.kontraktor;
      form.pelaksana = pkt.pelaksanaLapangan || pkt.pelaksana || form.pelaksana;
      form.pengawasLapangan = pkt.pengawasLapangan || props.namaPembantuPptk || form.pengawasLapangan;
      form.namaPelaksanaLapangan = pkt.pelaksanaLapangan || pkt.pelaksana || form.namaPelaksanaLapangan;
    },
    { immediate: true },
  );

  watch(
    [() => props.namaPembantuPptk, () => props.nipPembantuPptk],
    ([nama, nip]) => {
      if (nama) {
        form.namaPembantuPptk = nama;
        if (!form.pengawasLapangan) form.pengawasLapangan = nama;
      }
      if (nip) {
        form.nipPembantuPptk = nip;
      }
    },
    { immediate: true },
  );

  const totalTenagaKerja = computed(() =>
    form.tenagaKerja.reduce((sum, row) => sum + (Number(row.jumlah) || 0), 0),
  );

  const barisUraianPekerjaan = computed(() => {
    const lines = (form.uraianPekerjaanHariIni || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const minimalBaris = 10;
    const hasil = [...lines];
    while (hasil.length < minimalBaris) {
      hasil.push('');
    }
    return hasil;
  });

  function tambahBarisBahan() {
    form.bahanBangunan.push({ uraian: '', masuk: '', diterima: '', ditolak: '' });
  }

  function cetakDokumenHarian() {
    modeTampilan.value = 'PRATINJAU';
    setTimeout(() => window.print(), 60);
  }

  function submitHarian() {
    emit('kirim-laporan', {
      developerId: DEVELOPER_ID_OULTRA29,
      paketId: props.paket.id,
      jenisTemplate: 'LAPORAN_HARIAN',
      jenisLaporan: 'HARIAN',
      tanggalLaporan: form.tanggalLaporan,
      catatanHariIni: form.catatanHariIni,
      pekerjaan: form.pekerjaan,
      kegiatan: form.kegiatan,
      kontraktor: form.kontraktor,
      pelaksana: form.pelaksana,
      pengawasLapangan: form.pengawasLapangan,
      jamMulai: form.jamMulai,
      jamSelesai: form.jamSelesai,
      cuaca: form.cuaca,
      jumlahTenagaKerja: totalTenagaKerja.value,
      tenagaKerja: form.tenagaKerja.map((t) => ({ ...t, jumlah: Number(t.jumlah) || 0 })),
      bahanBangunan: form.bahanBangunan.filter(
        (b) => b.uraian || b.masuk || b.diterima || b.ditolak,
      ),
      peralatanKerja: form.peralatanKerja,
      uraianPekerjaan: form.uraianPekerjaanHariIni,
      pengesahan: {
        inspektor: form.namaInspektor,
        pelaksanaLapangan: form.namaPelaksanaLapangan,
        pembantuPptk: form.namaPembantuPptk,
        nipPembantuPptk: form.nipPembantuPptk,
      },
    });

    form.catatanHariIni = '';
    form.uraianPekerjaanHariIni = '';
    form.bahanBangunan = buatBarisBahanAwal();
    form.tenagaKerja = buatBarisTenagaAwal();
  }

  return {
    modeTampilan,
    form,
    totalTenagaKerja,
    barisUraianPekerjaan,
    tambahBarisBahan,
    cetakDokumenHarian,
    submitHarian,
  };
}