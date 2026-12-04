-- CreateEnum
CREATE TYPE "KodeBidang" AS ENUM ('BM', 'BK', 'CK', 'SDA', 'TR');

-- CreateEnum
CREATE TYPE "PeranPengguna" AS ENUM ('PA', 'KPA', 'PPK', 'PPTK', 'PENGAWAS_LAPANGAN');

-- CreateEnum
CREATE TYPE "JenisLaporan" AS ENUM ('HARIAN', 'MINGGUAN_BOBOT', 'MINGGUAN_NAKER', 'BULANAN');

-- CreateEnum
CREATE TYPE "StatusPaket" AS ENUM ('DRAFT_IMPOR', 'DITUGASKAN_PPK', 'DITUGASKAN_PPTK', 'AKTIF_LAPANGAN', 'SELESAI');

-- CreateEnum
CREATE TYPE "StatusVerifikasi" AS ENUM ('TERKIRIM', 'DITINJAU_PPTK', 'DISETUJUI_PPK', 'PERLU_PERBAIKAN');

-- CreateTable
CREATE TABLE "bidang_unit" (
    "id" UUID NOT NULL,
    "kode_bidang" "KodeBidang" NOT NULL,
    "nama_bidang" VARCHAR(120) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bidang_unit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengguna_ereport" (
    "id" UUID NOT NULL,
    "nip" VARCHAR(32) NOT NULL,
    "nama_lengkap" VARCHAR(150) NOT NULL,
    "peran_kode" "PeranPengguna" NOT NULL,
    "bidang_id" UUID,
    "password_hash" VARCHAR(255) NOT NULL,
    "mfa_enabled" BOOLEAN NOT NULL DEFAULT false,
    "mfa_secret_enc" VARCHAR(255),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengguna_ereport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paket_pekerjaan" (
    "id" UUID NOT NULL,
    "sipkak_paket_id" VARCHAR(64) NOT NULL,
    "kode_paket" VARCHAR(64) NOT NULL,
    "nama_paket" VARCHAR(255) NOT NULL,
    "lokasi_pekerjaan" VARCHAR(255),
    "nilai_kontrak" DECIMAL(18,2),
    "tahun_anggaran" INTEGER NOT NULL,
    "triwulan_target" INTEGER,
    "bidang_id" UUID NOT NULL,
    "kpa_user_id" UUID,
    "ppk_user_id" UUID,
    "pptk_user_id" UUID,
    "status_paket" "StatusPaket" NOT NULL DEFAULT 'DRAFT_IMPOR',
    "public_chain_id" VARCHAR(128) NOT NULL,
    "prev_chain_hash" VARCHAR(128) NOT NULL,
    "chain_hash" VARCHAR(128) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "paket_pekerjaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penugasan_pengawas" (
    "id" UUID NOT NULL,
    "paket_id" UUID NOT NULL,
    "pengawas_user_id" UUID NOT NULL,
    "ditugaskan_oleh_pptk_id" UUID NOT NULL,
    "aktif_mulai" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "aktif_selesai" TIMESTAMP(3),
    "status_aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "penugasan_pengawas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "time_schedule_paket" (
    "id" UUID NOT NULL,
    "paket_id" UUID NOT NULL,
    "minggu_ke" INTEGER NOT NULL,
    "periode_label" VARCHAR(80) NOT NULL,
    "bobot_rencana_persen" DECIMAL(6,2) NOT NULL,
    "bobot_kumulatif_persen" DECIMAL(6,2) NOT NULL,
    "dibuat_oleh_id" UUID NOT NULL,
    "public_chain_id" VARCHAR(128) NOT NULL,
    "prev_chain_hash" VARCHAR(128) NOT NULL,
    "chain_hash" VARCHAR(128) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "time_schedule_paket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laporan_progress" (
    "id" UUID NOT NULL,
    "paket_id" UUID NOT NULL,
    "jenis_laporan" "JenisLaporan" NOT NULL,
    "tanggal_laporan" DATE NOT NULL,
    "periode_ke" INTEGER,
    "realisasi_bobot_persen" DECIMAL(6,2),
    "deviasi_bobot_persen" DECIMAL(6,2),
    "jumlah_tenaga_kerja" INTEGER,
    "uraian_pekerjaan" TEXT NOT NULL,
    "kendala_lapangan" TEXT,
    "rencana_tindak_lanjut" TEXT,
    "status_verifikasi" "StatusVerifikasi" NOT NULL DEFAULT 'TERKIRIM',
    "pelapor_user_id" UUID NOT NULL,
    "public_chain_id" VARCHAR(128) NOT NULL,
    "prev_chain_hash" VARCHAR(128) NOT NULL,
    "chain_hash" VARCHAR(128) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "laporan_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dokumentasi_pekerjaan" (
    "id" UUID NOT NULL,
    "paket_id" UUID NOT NULL,
    "laporan_id" UUID,
    "judul_dokumentasi" VARCHAR(160) NOT NULL,
    "keterangan_foto" TEXT,
    "koordinat_lokasi" VARCHAR(100),
    "file_path_aman" VARCHAR(500) NOT NULL,
    "mime_type" VARCHAR(80) NOT NULL,
    "diunggah_oleh_id" UUID NOT NULL,
    "public_chain_id" VARCHAR(128) NOT NULL,
    "prev_chain_hash" VARCHAR(128) NOT NULL,
    "chain_hash" VARCHAR(128) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dokumentasi_pekerjaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "log_sinkronisasi_sipkak" (
    "id" UUID NOT NULL,
    "batch_kode" VARCHAR(64) NOT NULL,
    "bidang_id" UUID NOT NULL,
    "tahun_anggaran" INTEGER NOT NULL,
    "triwulan" INTEGER NOT NULL,
    "jumlah_diimpor" INTEGER NOT NULL DEFAULT 0,
    "status_proses" VARCHAR(40) NOT NULL,
    "diimpor_oleh_kpa_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "log_sinkronisasi_sipkak_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "log_audit_akses" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "peran_kode" "PeranPengguna",
    "aksi" VARCHAR(80) NOT NULL,
    "entitas_tipe" VARCHAR(60) NOT NULL,
    "entitas_ref_id" VARCHAR(128),
    "chain_hash_terkait" VARCHAR(128),
    "ip_address" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "log_audit_akses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bidang_unit_kode_bidang_key" ON "bidang_unit"("kode_bidang");

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_ereport_nip_key" ON "pengguna_ereport"("nip");

-- CreateIndex
CREATE INDEX "pengguna_ereport_peran_kode_bidang_id_is_active_idx" ON "pengguna_ereport"("peran_kode", "bidang_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "paket_pekerjaan_sipkak_paket_id_key" ON "paket_pekerjaan"("sipkak_paket_id");

-- CreateIndex
CREATE UNIQUE INDEX "paket_pekerjaan_kode_paket_key" ON "paket_pekerjaan"("kode_paket");

-- CreateIndex
CREATE UNIQUE INDEX "paket_pekerjaan_public_chain_id_key" ON "paket_pekerjaan"("public_chain_id");

-- CreateIndex
CREATE INDEX "paket_pekerjaan_bidang_id_tahun_anggaran_status_paket_idx" ON "paket_pekerjaan"("bidang_id", "tahun_anggaran", "status_paket");

-- CreateIndex
CREATE INDEX "paket_pekerjaan_ppk_user_id_tahun_anggaran_idx" ON "paket_pekerjaan"("ppk_user_id", "tahun_anggaran");

-- CreateIndex
CREATE INDEX "paket_pekerjaan_pptk_user_id_tahun_anggaran_idx" ON "paket_pekerjaan"("pptk_user_id", "tahun_anggaran");

-- CreateIndex
CREATE INDEX "penugasan_pengawas_pengawas_user_id_status_aktif_idx" ON "penugasan_pengawas"("pengawas_user_id", "status_aktif");

-- CreateIndex
CREATE UNIQUE INDEX "penugasan_pengawas_paket_id_pengawas_user_id_key" ON "penugasan_pengawas"("paket_id", "pengawas_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "time_schedule_paket_public_chain_id_key" ON "time_schedule_paket"("public_chain_id");

-- CreateIndex
CREATE INDEX "time_schedule_paket_paket_id_minggu_ke_idx" ON "time_schedule_paket"("paket_id", "minggu_ke");

-- CreateIndex
CREATE UNIQUE INDEX "time_schedule_paket_paket_id_minggu_ke_key" ON "time_schedule_paket"("paket_id", "minggu_ke");

-- CreateIndex
CREATE UNIQUE INDEX "laporan_progress_public_chain_id_key" ON "laporan_progress"("public_chain_id");

-- CreateIndex
CREATE INDEX "laporan_progress_paket_id_jenis_laporan_tanggal_laporan_idx" ON "laporan_progress"("paket_id", "jenis_laporan", "tanggal_laporan");

-- CreateIndex
CREATE INDEX "laporan_progress_pelapor_user_id_tanggal_laporan_idx" ON "laporan_progress"("pelapor_user_id", "tanggal_laporan");

-- CreateIndex
CREATE UNIQUE INDEX "dokumentasi_pekerjaan_public_chain_id_key" ON "dokumentasi_pekerjaan"("public_chain_id");

-- CreateIndex
CREATE INDEX "dokumentasi_pekerjaan_paket_id_created_at_idx" ON "dokumentasi_pekerjaan"("paket_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "log_sinkronisasi_sipkak_batch_kode_key" ON "log_sinkronisasi_sipkak"("batch_kode");

-- CreateIndex
CREATE INDEX "log_sinkronisasi_sipkak_bidang_id_tahun_anggaran_triwulan_idx" ON "log_sinkronisasi_sipkak"("bidang_id", "tahun_anggaran", "triwulan");

-- CreateIndex
CREATE INDEX "log_audit_akses_user_id_created_at_idx" ON "log_audit_akses"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "log_audit_akses_entitas_tipe_created_at_idx" ON "log_audit_akses"("entitas_tipe", "created_at");

-- AddForeignKey
ALTER TABLE "pengguna_ereport" ADD CONSTRAINT "pengguna_ereport_bidang_id_fkey" FOREIGN KEY ("bidang_id") REFERENCES "bidang_unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paket_pekerjaan" ADD CONSTRAINT "paket_pekerjaan_bidang_id_fkey" FOREIGN KEY ("bidang_id") REFERENCES "bidang_unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paket_pekerjaan" ADD CONSTRAINT "paket_pekerjaan_kpa_user_id_fkey" FOREIGN KEY ("kpa_user_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paket_pekerjaan" ADD CONSTRAINT "paket_pekerjaan_ppk_user_id_fkey" FOREIGN KEY ("ppk_user_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paket_pekerjaan" ADD CONSTRAINT "paket_pekerjaan_pptk_user_id_fkey" FOREIGN KEY ("pptk_user_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penugasan_pengawas" ADD CONSTRAINT "penugasan_pengawas_paket_id_fkey" FOREIGN KEY ("paket_id") REFERENCES "paket_pekerjaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penugasan_pengawas" ADD CONSTRAINT "penugasan_pengawas_pengawas_user_id_fkey" FOREIGN KEY ("pengawas_user_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penugasan_pengawas" ADD CONSTRAINT "penugasan_pengawas_ditugaskan_oleh_pptk_id_fkey" FOREIGN KEY ("ditugaskan_oleh_pptk_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_schedule_paket" ADD CONSTRAINT "time_schedule_paket_paket_id_fkey" FOREIGN KEY ("paket_id") REFERENCES "paket_pekerjaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_schedule_paket" ADD CONSTRAINT "time_schedule_paket_dibuat_oleh_id_fkey" FOREIGN KEY ("dibuat_oleh_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan_progress" ADD CONSTRAINT "laporan_progress_paket_id_fkey" FOREIGN KEY ("paket_id") REFERENCES "paket_pekerjaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan_progress" ADD CONSTRAINT "laporan_progress_pelapor_user_id_fkey" FOREIGN KEY ("pelapor_user_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dokumentasi_pekerjaan" ADD CONSTRAINT "dokumentasi_pekerjaan_paket_id_fkey" FOREIGN KEY ("paket_id") REFERENCES "paket_pekerjaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dokumentasi_pekerjaan" ADD CONSTRAINT "dokumentasi_pekerjaan_laporan_id_fkey" FOREIGN KEY ("laporan_id") REFERENCES "laporan_progress"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dokumentasi_pekerjaan" ADD CONSTRAINT "dokumentasi_pekerjaan_diunggah_oleh_id_fkey" FOREIGN KEY ("diunggah_oleh_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_sinkronisasi_sipkak" ADD CONSTRAINT "log_sinkronisasi_sipkak_bidang_id_fkey" FOREIGN KEY ("bidang_id") REFERENCES "bidang_unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_sinkronisasi_sipkak" ADD CONSTRAINT "log_sinkronisasi_sipkak_diimpor_oleh_kpa_id_fkey" FOREIGN KEY ("diimpor_oleh_kpa_id") REFERENCES "pengguna_ereport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_audit_akses" ADD CONSTRAINT "log_audit_akses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "pengguna_ereport"("id") ON DELETE SET NULL ON UPDATE CASCADE;
