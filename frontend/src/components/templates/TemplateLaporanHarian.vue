<!-- File: frontend/src/components/templates/TemplateLaporanHarian.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { computed, reactive, ref, watch } from 'vue';

const DEVELOPER_ID_OULTRA29 = 'Oultra29';

const DAFTAR_KEAHLIAN_DEFAULT = [
  'PELAKSANA',
  'MANDOR',
  'KEPALA TUKANG',
  'TUKANG BESI',
  'TUKANG BATU',
  'TUKANG KAYU',
  'TUKANG LAS',
  'PEKERJA',
];

const props = defineProps({
  paket: { type: Object, required: true },
  riwayatHarian: { type: Array, default: () => [] },
  bisaInput: { type: Boolean, default: true },
  namaPembantuPptk: { type: String, default: '' },
  nipPembantuPptk: { type: String, default: '' },
});

const emit = defineEmits(['kirim-laporan']);

const modeTampilan = ref('FORM'); // 'FORM' | 'PRATINJAU'

function buatBarisTenagaAwal() {
  return DAFTAR_KEAHLIAN_DEFAULT.map((keahlian) => ({
    keahlian,
    jumlah: 0,
  }));
}

function buatBarisBahanAwal() {
  return [
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
    { uraian: '', masuk: '', diterima: '', ditolak: '' },
  ];
}

const form = reactive({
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
</script>

<template>
  <section :data-dev-id="DEVELOPER_ID_OULTRA29" class="lh-wrap">
    <div class="lh-toolbar print:hidden">
      <div class="lh-toolbar-title">
        <span class="lh-badge">LAPORAN HARIAN &bull; PEMBANTU PPTK</span>
        <strong>{{ paket?.namaPaket || 'Paket Pekerjaan' }}</strong>
      </div>
      <div class="lh-toolbar-actions">
        <button
          type="button"
          class="lh-btn"
          :class="{ 'lh-btn--active': modeTampilan === 'FORM' }"
          @click="modeTampilan = 'FORM'"
        >
          Form Isian
        </button>
        <button
          type="button"
          class="lh-btn"
          :class="{ 'lh-btn--active': modeTampilan === 'PRATINJAU' }"
          @click="modeTampilan = 'PRATINJAU'"
        >
          Pratinjau Format Cetak
        </button>
        <button type="button" class="lh-btn lh-btn--outline" @click="cetakDokumenHarian">
          Cetak Laporan Harian
        </button>
      </div>
    </div>

    <!-- Mode Form Isian Pembantu PPTK -->
    <form
      v-if="bisaInput && modeTampilan === 'FORM'"
      class="lh-form print:hidden"
      @submit.prevent="submitHarian"
    >
      <div class="lh-grid-2">
        <div class="lh-box">
          <h4>Identitas Laporan &amp; Pekerjaan</h4>
          <label>
            <span>Catatan Pada Hari Ini</span>
            <input v-model="form.catatanHariIni" type="text" placeholder="Contoh: Hari ke-12 pelaksanaan" />
          </label>
          <label>
            <span>Tanggal Laporan</span>
            <input v-model="form.tanggalLaporan" type="date" required />
          </label>
          <label>
            <span>Pekerjaan</span>
            <input v-model="form.pekerjaan" type="text" required />
          </label>
          <label>
            <span>Kegiatan</span>
            <input v-model="form.kegiatan" type="text" />
          </label>
        </div>

        <div class="lh-box">
          <h4>Pihak Pelaksana &amp; Pengawas</h4>
          <label>
            <span>Kontraktor</span>
            <input v-model="form.kontraktor" type="text" placeholder="Nama perusahaan / kontraktor" />
          </label>
          <label>
            <span>Pelaksana</span>
            <input v-model="form.pelaksana" type="text" placeholder="Nama pelaksana pekerjaan" />
          </label>
          <label>
            <span>Pengawas Lapangan</span>
            <input v-model="form.pengawasLapangan" type="text" placeholder="Nama pengawas lapangan" />
          </label>
        </div>
      </div>

      <div class="lh-grid-3">
        <!-- Tenaga Kerja -->
        <div class="lh-box">
          <div class="lh-box-head">
            <h4>TENAGA KERJA</h4>
            <small>Total: <strong>{{ totalTenagaKerja }}</strong></small>
          </div>
          <table class="lh-mini-table">
            <thead>
              <tr>
                <th>JUMLAH</th>
                <th>KEAHLIAN</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tk in form.tenagaKerja" :key="tk.keahlian">
                <td class="lh-num-col">
                  <input v-model.number="tk.jumlah" type="number" min="0" />
                </td>
                <td>{{ tk.keahlian }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Bahan Bangunan -->
        <div class="lh-box">
          <div class="lh-box-head">
            <h4>BAHAN BANGUNAN</h4>
            <button type="button" class="lh-link-btn" @click="tambahBarisBahan">+ Baris</button>
          </div>
          <table class="lh-mini-table">
            <thead>
              <tr>
                <th>BAHAN</th>
                <th>MASUK</th>
                <th>DITERIMA</th>
                <th>DITOLAK</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(bh, idx) in form.bahanBangunan" :key="idx">
                <td><input v-model="bh.uraian" type="text" placeholder="Jenis bahan" /></td>
                <td><input v-model="bh.masuk" type="text" placeholder="-" /></td>
                <td><input v-model="bh.diterima" type="text" placeholder="-" /></td>
                <td><input v-model="bh.ditolak" type="text" placeholder="-" /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Peralatan Kerja & Waktu/Cuaca -->
        <div class="lh-box">
          <h4>PERALATAN KERJA &amp; WAKTU</h4>
          <label>
            <span>Peralatan Kerja</span>
            <textarea v-model="form.peralatanKerja" rows="4" />
          </label>
          <div class="lh-inline-2">
            <label>
              <span>Mulai (WIB)</span>
              <input v-model="form.jamMulai" type="time" />
            </label>
            <label>
              <span>Selesai (WIB)</span>
              <input v-model="form.jamSelesai" type="time" />
            </label>
          </div>
          <label>
            <span>Cuaca</span>
            <select v-model="form.cuaca" data-dev-id="Oultra29">
              <option value="Cerah">Cerah</option>
              <option value="Hujan">Hujan</option>
            </select>
          </label>
        </div>
      </div>

      <div class="lh-box">
        <h4>PEKERJAAN YANG DISELENGGARAKAN PADA HARI INI</h4>
        <textarea
          v-model="form.uraianPekerjaanHariIni"
          rows="6"
          placeholder="Tuliskan rincian pekerjaan yang diselenggarakan pada hari ini (tiap baris menjadi satu baris catatan)..."
          required
        />
      </div>

      <div class="lh-grid-3">
        <label class="lh-box">
          <span>Diperiksa Oleh (Konsultan Pengawas PT/CV) — Inspektor</span>
          <input v-model="form.namaInspektor" type="text" placeholder="Nama Lengkap / Inspektor" />
        </label>
        <label class="lh-box">
          <span>Dibuat Oleh (PT/CV/Firma) — Pelaksana Lapangan</span>
          <input v-model="form.namaPelaksanaLapangan" type="text" placeholder="Nama Lengkap / Pelaksana Lapangan" />
        </label>
        <div class="lh-box">
          <label>
            <span>Disetujui Oleh (PEMBANTU PPTK)</span>
            <input v-model="form.namaPembantuPptk" type="text" placeholder="Nama Lengkap Pembantu PPTK" />
          </label>
          <label>
            <span>NIP Pembantu PPTK</span>
            <input v-model="form.nipPembantuPptk" type="text" placeholder="NIP Pembantu PPTK" />
          </label>
        </div>
      </div>

      <button type="submit" class="lh-btn lh-btn--primary">Simpan &amp; Kirim Laporan Harian</button>
    </form>

    <!-- Mode Pratinjau & Cetak Resmi Sesuai Format Laporan Harian -->
    <article v-else class="lh-sheet">
      <div class="lh-sheet-header">
        <div class="lh-sheet-row">
          <div><strong>Catatan Pada Hari ini</strong> : {{ form.catatanHariIni || '-' }}</div>
          <div><strong>Kontraktor</strong> : {{ form.kontraktor || '-' }}</div>
        </div>
        <div class="lh-sheet-row">
          <div><strong>Pekerjaan</strong> : {{ form.pekerjaan || '-' }}</div>
          <div><strong>Pelaksana</strong> : {{ form.pelaksana || '-' }}</div>
        </div>
        <div class="lh-sheet-row">
          <div><strong>Kegiatan</strong> : {{ form.kegiatan || '-' }}</div>
          <div><strong>Pengawas Lapangan</strong> : {{ form.pengawasLapangan || '-' }}</div>
        </div>
      </div>

      <h3 class="lh-sheet-title">LAPORAN HARIAN</h3>

      <table class="lh-sheet-table">
        <thead>
          <tr>
            <th colspan="2">TENAGA KERJA</th>
            <th colspan="3">BAHAN BANGUNAN</th>
            <th>PERALATAN KERJA</th>
          </tr>
          <tr>
            <th>JUMLAH</th>
            <th>KEAHLIAN</th>
            <th>YANG MASUK</th>
            <th>YANG DITERIMA</th>
            <th>YANG DITOLAK</th>
            <th rowspan="2" class="lh-align-top">
              <pre class="lh-pre">{{ form.peralatanKerja }}</pre>
            </th>
          </tr>
          <tr>
            <th colspan="2" class="lh-sub-hint">Rincian Tenaga</th>
            <th colspan="3" class="lh-sub-hint">Rekap Bahan</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(tk, i) in form.tenagaKerja" :key="tk.keahlian">
            <td class="lh-center">{{ tk.jumlah || '' }}</td>
            <td>{{ tk.keahlian }}</td>
            <td>{{ form.bahanBangunan[i]?.masuk || '' }}</td>
            <td>{{ form.bahanBangunan[i]?.diterima || '' }}</td>
            <td>{{ form.bahanBangunan[i]?.ditolak || '' }}</td>
            <td>{{ form.bahanBangunan[i]?.uraian || '' }}</td>
          </tr>
        </tbody>
      </table>

      <div class="lh-time-bar">
        <div>
          <strong>Pekerjaan di Mulai</strong> : Jam {{ form.jamMulai }} s.d. {{ form.jamSelesai }} WIB
        </div>
        <div>
          <strong>Cuaca</strong> : {{ form.cuaca || '-' }}
        </div>
      </div>

      <div class="lh-work-section">
        <div class="lh-work-heading">PEKERJAAN YANG DISELENGGARAKAN PADA HARI INI</div>
        <div class="lh-work-lines">
          <div v-for="(baris, idx) in barisUraianPekerjaan" :key="idx" class="lh-work-line">
            {{ baris }}
          </div>
        </div>
      </div>

      <div class="lh-ttd-grid">
        <div class="lh-ttd-col">
          <p>Diperiksa Oleh,<br />Konsultan Pengawas<br />PT/CV</p>
          <div class="lh-ttd-space"></div>
          <p class="lh-ttd-name">{{ form.namaInspektor || 'Nama Lengkap' }}</p>
          <p class="lh-ttd-role">Inspektor</p>
        </div>

        <div class="lh-ttd-col">
          <p>Dibuat Oleh,<br />PT/CV/Firma</p>
          <div class="lh-ttd-space"></div>
          <p class="lh-ttd-name">{{ form.namaPelaksanaLapangan || 'Nama Lengkap' }}</p>
          <p class="lh-ttd-role">Pelaksana Lapangan</p>
        </div>
      </div>

      <div class="lh-ttd-center">
        <p>Disetujui Oleh,<br /><strong>PEMBANTU PPTK</strong></p>
        <div class="lh-ttd-space"></div>
        <p class="lh-ttd-name">{{ form.namaPembantuPptk || 'Nama Lengkap' }}</p>
        <p class="lh-ttd-role">NIP. {{ form.nipPembantuPptk || '...................' }}</p>
      </div>
    </article>

    <div v-if="riwayatHarian.length > 0" class="lh-riwayat print:hidden">
      <h4>Riwayat Laporan Harian Tersimpan ({{ riwayatHarian.length }})</h4>
      <div v-for="lap in riwayatHarian" :key="lap.id" class="lh-riwayat-item">
        <strong>{{ lap.tanggalLaporan }}</strong> &bull; <span>{{ lap.statusVerifikasi || 'TERKIRIM' }}</span>
        <p>{{ lap.uraianPekerjaan }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lh-wrap {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  font-family: Arial, Helvetica, sans-serif;
  color: #111827;
}
.lh-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}
.lh-badge {
  display: inline-block;
  background: #1e3a8a;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  margin-right: 0.5rem;
}
.lh-toolbar-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.lh-btn {
  padding: 0.45rem 0.85rem;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.lh-btn--active {
  background: #1d4ed8;
  border-color: #1d4ed8;
  color: #ffffff;
}
.lh-btn--primary {
  background: #0f766e;
  border-color: #0f766e;
  color: #ffffff;
  padding: 0.65rem 1.2rem;
}
.lh-btn--outline {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1e3a8a;
}
.lh-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.lh-grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}
.lh-grid-3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}
.lh-box {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.lh-box h4 {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}
.lh-box-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.lh-link-btn {
  background: none;
  border: none;
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.lh-box label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 12px;
  font-weight: 600;
}
.lh-box input,
.lh-box textarea {
  border: 1px solid #94a3b8;
  border-radius: 4px;
  padding: 0.4rem 0.55rem;
  font-size: 12px;
  font-family: inherit;
}
.lh-inline-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}
.lh-mini-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
}
.lh-mini-table th,
.lh-mini-table td {
  border: 1px solid #cbd5e1;
  padding: 0.25rem 0.35rem;
}
.lh-mini-table input {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 3px;
  padding: 0.2rem 0.3rem;
  font-size: 11px;
}
.lh-num-col {
  width: 64px;
}
.lh-sheet {
  background: #ffffff;
  border: 1px solid #111827;
  padding: 1.5rem;
  color: #000000;
}
.lh-sheet-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  font-size: 12px;
  margin-bottom: 0.35rem;
}
.lh-sheet-title {
  text-align: center;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  margin: 1rem 0 0.75rem;
}
.lh-sheet-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
}
.lh-sheet-table th,
.lh-sheet-table td {
  border: 1px solid #000000;
  padding: 0.3rem 0.45rem;
}
.lh-sub-hint {
  font-size: 10px;
  font-weight: 600;
}
.lh-align-top {
  vertical-align: top;
}
.lh-pre {
  margin: 0;
  white-space: pre-wrap;
  font-family: inherit;
  font-size: 11px;
}
.lh-center {
  text-align: center;
}
.lh-time-bar {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  border-left: 1px solid #000000;
  border-right: 1px solid #000000;
  border-bottom: 1px solid #000000;
  padding: 0.4rem 0.6rem;
  font-size: 11px;
}
.lh-work-section {
  border-left: 1px solid #000000;
  border-right: 1px solid #000000;
  border-bottom: 1px solid #000000;
}
.lh-work-heading {
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  padding: 0.35rem;
  border-bottom: 1px solid #000000;
}
.lh-work-line {
  min-height: 22px;
  border-bottom: 1px solid #cbd5e1;
  padding: 0.2rem 0.6rem;
  font-size: 11px;
}
.lh-work-line:last-child {
  border-bottom: none;
}
.lh-ttd-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-top: 1.5rem;
  text-align: center;
  font-size: 11px;
}
.lh-ttd-center {
  margin-top: 1.5rem;
  text-align: center;
  font-size: 11px;
}
.lh-ttd-space {
  height: 54px;
}
.lh-ttd-name {
  font-weight: 700;
  text-decoration: underline;
  margin: 0;
}
.lh-ttd-role {
  margin: 0.15rem 0 0;
}
.lh-riwayat {
  border-top: 1px dashed #94a3b8;
  padding-top: 0.75rem;
  font-size: 12px;
}
.lh-riwayat-item {
  padding: 0.4rem 0;
  border-bottom: 1px solid #e2e8f0;
}
</style>
