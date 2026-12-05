/**
 * File: backend/src/modules/laporan/laporan.verifikasi.ts
 * Developer ID: Oultra29 | Modul verifikasi berjenjang & TTE laporan DPUPR Karimun
 */
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/oultra29-chain-id.strong';
import type {
  StatusVerifikasiPrisma,
  VerifikasiBerjenjangInput,
} from "./laporan.helpers";

export async function prosesVerifikasiLaporanBerjenjang(
  input: VerifikasiBerjenjangInput,
  prismaClient: Record<string, any>,
) {
  const db = prismaClient;
  const laporan = await db.laporanProgress.findUnique({
    where: { id: input.laporanId },
    include: { paket: true },
  });

  if (!laporan) {
    throw new Error(`Laporan dengan ID '${input.laporanId}' tidak ditemukan.`);
  }

  // Urutan operasional Oultra29: Penyedia -> Konsultan Pengawas -> Pembantu PPTK/Pengawas Lapangan -> PPTK -> PPK Mengetahui
  if (
    input.statusVerifikasi === 'REVISI' &&
    (!input.catatanVerifikator || !input.catatanVerifikator.trim())
  ) {
    throw new Error(
      'Catatan verifikator wajib diisi saat mengembalikan laporan untuk revisi (Oultra29).',
    );
  }

  const tahap = input.tahapAlur;
  const roleUpper = input.verifikatorRole.toUpperCase();
  const isPenyedia =
    tahap === 'PENGAWAS_LAPANGAN_PENYEDIA' ||
    tahap === 'PELAKSANA_LAPANGAN' ||
    tahap === 'DIREKTUR_PENYEDIA_JASA' ||
    (!tahap &&
      (roleUpper.includes('PENYEDIA') ||
        roleUpper.includes('KONTRAKTOR') ||
        roleUpper.includes('PELAKSANA')));
  const isKonsultan =
    !isPenyedia &&
    (tahap === 'KONSULTAN_PENGAWAS' ||
      tahap === 'INSPECTOR' ||
      tahap === 'SUPERVISI_ENGINEERING' ||
      tahap === 'DIREKTUR_KONSULTAN_PENGAWAS' ||
      (!tahap && roleUpper.includes('KONSULTAN')));
  const isPembantuAtauPengawasLapangan =
    !isPenyedia &&
    !isKonsultan &&
    (tahap === 'PEMBANTU_PPTK_PENGAWAS_LAPANGAN' ||
      (!tahap &&
        (roleUpper.includes('PEMBANTU') || roleUpper.includes('PENGAWAS'))));
  const isPpk =
    !isPenyedia &&
    !isKonsultan &&
    !isPembantuAtauPengawasLapangan &&
    (tahap === 'PPK_MENGETAHUI' || (!tahap && roleUpper.includes('PPK')));

  if (
    input.statusVerifikasi === 'DISETUJUI' &&
    isPpk &&
    laporan.statusVerifikasi !== 'DITINJAU_PPTK' &&
    laporan.statusVerifikasi !== 'DISETUJUI_PPK'
  ) {
    throw new Error(
      'PPK hanya dapat memberikan TTE Mengetahui setelah laporan melewati peninjauan/TTE PPTK (Oultra29).',
    );
  }

  const statusPrisma: StatusVerifikasiPrisma =
    input.statusVerifikasi === 'REVISI'
      ? 'PERLU_PERBAIKAN'
      : isPpk
        ? 'DISETUJUI_PPK'
        : isPenyedia
          ? 'TERKIRIM'
          : 'DITINJAU_PPTK';

  const spesifikasiLama =
    laporan.dataTemplateSpesifik && typeof laporan.dataTemplateSpesifik === 'object'
      ? (laporan.dataTemplateSpesifik as Record<string, unknown>)
      : {};
  const workflowLama =
    spesifikasiLama.tteWorkflowOultra29 &&
    typeof spesifikasiLama.tteWorkflowOultra29 === 'object'
      ? (spesifikasiLama.tteWorkflowOultra29 as Record<string, unknown>)
      : {};

  const ttePenyediaAktif = Boolean(isPenyedia && input.statusVerifikasi === 'DISETUJUI');
  const tandaTanganAktif = isKonsultan
    ? Boolean(input.tandaTanganKonsultan ?? input.statusVerifikasi === 'DISETUJUI')
    : Boolean(input.tandaTanganKonsultan);
  const ttePptkAktif = Boolean(
    input.ttePptk ??
      (!isPenyedia &&
        !isKonsultan &&
        !isPpk &&
        !isPembantuAtauPengawasLapangan &&
        input.statusVerifikasi === 'DISETUJUI'),
  );
  const ttePpkAktif = Boolean(
    input.ttePpkMengetahui ?? (isPpk && input.statusVerifikasi === 'DISETUJUI'),
  );

  const timestampNow = new Date().toISOString();
  const dataUpdate: Record<string, unknown> = {
    statusVerifikasi: statusPrisma,
    dataTemplateSpesifik: {
      ...spesifikasiLama,
      ...(ttePenyediaAktif
        ? {
            ttePenyediaJasa: {
              signed: true,
              signedByUserId: input.verifikatorUserId,
              signedByRole: input.verifikatorRole,
              signedAt: timestampNow,
              forwardedTo: 'KONSULTAN_PENGAWAS',
              developerId: 'Oultra29',
            },
          }
        : {}),
      tteWorkflowOultra29: {
        ...workflowLama,
        lastStatus: statusPrisma,
        lastActorUserId: input.verifikatorUserId,
        lastActorRole: input.verifikatorRole,
        lastTahapAlur: tahap ?? null,
        lastCatatan: input.catatanVerifikator ?? null,
        updatedAt: timestampNow,
        tandaTanganKonsultan: tandaTanganAktif || Boolean(workflowLama.tandaTanganKonsultan),
        ttePptk: ttePptkAktif || Boolean(workflowLama.ttePptk),
        ttePpkMengetahui: ttePpkAktif || Boolean(workflowLama.ttePpkMengetahui),
        developerId: 'Oultra29',
      },
    },
  };
  if (typeof input.uraianPekerjaan === 'string' && input.uraianPekerjaan.trim().length > 0) {
    dataUpdate.uraianPekerjaan = input.uraianPekerjaan.trim();
  }
  if (input.kendalaLapangan !== undefined) {
    dataUpdate.kendalaLapangan = input.kendalaLapangan;
  }
  if (input.rencanaTindakLanjut !== undefined) {
    dataUpdate.rencanaTindakLanjut = input.rencanaTindakLanjut;
  }
  if (input.jumlahTenagaKerja !== undefined) {
    dataUpdate.jumlahTenagaKerja = input.jumlahTenagaKerja;
  }


  const tahapBerikutnya =
    input.statusVerifikasi === 'REVISI'
      ? 'KEMBALI_KE_KONTRAKTOR_PERBAIKAN_OULTRA29'
      : isPenyedia
        ? 'KONSULTAN_PENGAWAS_PEMERIKSAAN_VERIFIKASI_TTE'
        : isKonsultan
          ? 'KIRIM_KE_PEMBANTU_PPTK_PENGAWAS_LAPANGAN_TAHAP_5'
          : isPembantuAtauPengawasLapangan
            ? 'PPTK_CHECKING_TTE_TAHAP_6_7'
            : !isPpk
              ? 'PPK_MENGETAHUI_TTE_TAHAP_8'
              : 'SELESAI_TTE_PPK_MENGETAHUI';

  const rantaiVerifikasi = buatNodeRantaiKuatOultra29({
    scopeKode: `${input.kodeBidang}-VER-${input.verifikatorRole}`,
    entitasTipe: 'VERIFIKASI_LAPORAN',
    entityId: input.laporanId,
    prevChainHash: laporan.chainHash ?? 'GENESIS-OULTRA29',
    payloadRingkas: `STATUS:${statusPrisma}|TAHAP:${tahapBerikutnya}|VERIFIKATOR:${input.verifikatorUserId}|TTE_PENYEDIA:${ttePenyediaAktif}|TTD_KONSULTAN:${tandaTanganAktif}|TTE_PPTK:${ttePptkAktif}|TTE_PPK:${ttePpkAktif}|CATATAN:${input.catatanVerifikator ?? '-'}`,
  });

  dataUpdate.chainHash = rantaiVerifikasi.chainHash;

  const updated = await db.laporanProgress.update({
    where: { id: input.laporanId },
    data: dataUpdate,
  });

  return {
    laporan: updated,
    catatanVerifikator: input.catatanVerifikator ?? null,
    rantaiVerifikasi,
    developerId: 'Oultra29' as const,
  };
  }


