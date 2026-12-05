<!-- File: frontend/src/components/templates/LaporanHarianFormOultra29.vue -->
<!-- Developer ID: Oultra29 | e-Report DPUPR Kabupaten Karimun -->
<script setup>
import { DEVELOPER_ID_OULTRA29 } from '../../composables/useTemplateLaporanHarianOultra29';

defineProps({
  form: { type: Object, required: true },
  totalTenagaKerja: { type: Number, required: true },
});

const emit = defineEmits(['tambah-bahan', 'submit']);
</script>

<template>
  <form
    :data-dev-id="DEVELOPER_ID_OULTRA29"
    class="lh-form print:hidden"
    @submit.prevent="emit('submit')"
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
          <button type="button" class="lh-link-btn" @click="emit('tambah-bahan')">+ Baris</button>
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
</template>

<style scoped>
.lh-btn {
  padding: 0.45rem 0.85rem;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.lh-btn--primary {
  background: #0f766e;
  border-color: #0f766e;
  color: #ffffff;
  padding: 0.65rem 1.2rem;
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
</style>