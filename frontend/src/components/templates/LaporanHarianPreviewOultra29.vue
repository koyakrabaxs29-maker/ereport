<!-- File: frontend/src/components/templates/LaporanHarianPreviewOultra29.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { DEVELOPER_ID_OULTRA29 } from '../../composables/useTemplateLaporanHarianOultra29';

defineProps({
  form: { type: Object, required: true },
  barisUraianPekerjaan: { type: Array, required: true },
});
</script>

<template>
  <article :data-dev-id="DEVELOPER_ID_OULTRA29" class="lh-sheet">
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
</template>

<style scoped>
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
</style>