import {
  buatNodeRantaiKuatOultra29,
} from '../../security/chain-id.strong';
import {
  isDokumenBulananAtauTimeSchedule,
  isWewenangPembantuPptk,
  type StatusVerifikasiPrisma,
  type VerifikasiBerjenjangInput,
} from "./laporan.helpers";

export async function prosesVerifikasiLaporanBerjenjang(
  input: VerifikasiBerjenjangInput,
  prismaClient: Record<string, any>,
) {
  const db = prismaClient;
  const jalankanVerifikasi = async (tx: Record<string, any>) => {
    const laporan = await tx.laporanProgress.findUnique({
      where: { id: input.laporanId },
      include: { paket: true },
    });

    if (!laporan) {
      throw new Error(`Laporan dengan ID '${input.laporanId}' tidak ditemukan.`);
    }

    if (
      input.statusVerifikasi === 'REVISI' &&
      (!input.catatanVerifikator || !input.catatanVerifikator.trim())
    ) {
      throw new Error(
        'Catatan verifikator wajib diisi saat mengembalikan laporan untuk revisi.',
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
    const isPptkMurni =
      !isPenyedia && !isKonsultan && !isPembantuAtauPengawasLapangan && !isPpk;

    const spesifikasiLama =
      laporan.dataTemplateSpesifik && typeof laporan.dataTemplateSpesifik === 'object'
        ? (laporan.dataTemplateSpesifik as Record<string, unknown>)
        : {};
    const jenisTemplateAsli = String(
      spesifikasiLama.jenisTemplateAsli ?? spesifikasiLama.jenisTemplate ?? '',
    );

    // Aturan Wewenang Pembantu PPTK: hanya Laporan Harian & Laporan Mingguan Tenaga Kerja
    if (
      isPembantuAtauPengawasLapangan &&
      !isWewenangPembantuPptk(laporan.jenisLaporan, jenisTemplateAsli)
    ) {
      throw new Error(
        'Wewenang Pembantu PPTK hanya untuk memverifikasi Laporan Harian dan Laporan Mingguan Tenaga Kerja. Dokumen kemajuan, bulanan, dan time schedule menjadi kewenangan PPTK.',
      );
    }

    if (
      input.statusVerifikasi === 'DISETUJUI' &&
      isKonsultan &&
      laporan.statusVerifikasi === 'DISETUJUI_PPK'
    ) {
      throw new Error(
        'Laporan yang sudah disahkan PPK Mengetahui tidak dapat diverifikasi ulang oleh Konsultan Pengawas.',
      );
    }

    if (
      input.statusVerifikasi === 'DISETUJUI' &&
      (isPembantuAtauPengawasLapangan || isPptkMurni || isPpk) &&
      ['TERKIRIM', 'PERLU_PERBAIKAN', 'DRAFT'].includes(
        String(laporan.statusVerifikasi || ''),
      )
    ) {
      throw new Error(
        'Laporan harus melalui verifikasi Konsultan Pengawas terlebih dahulu sebelum diproses oleh Pembantu PPTK/Pengawas Lapangan, PPTK, atau PPK.',
      );
    }

    if (
      input.statusVerifikasi === 'DISETUJUI' &&
      isPpk &&
      laporan.statusVerifikasi !== 'DITINJAU_PPTK' &&
      laporan.statusVerifikasi !== 'DISETUJUI_PPK'
    ) {
      throw new Error(
        'PPK Mengetahui hanya dapat memberikan TTE setelah laporan melewati tahapan sebelumnya hingga PPTK.',
      );
    }

    // Prasyarat Otoritas PPK: wajib ada ACC PPTK pada Laporan Mingguan Kemajuan Pekerjaan sebelum TTE Laporan Bulanan / Time Schedule
    if (
      input.statusVerifikasi === 'DISETUJUI' &&
      isPpk &&
      isDokumenBulananAtauTimeSchedule(laporan.jenisLaporan, jenisTemplateAsli) &&
      tx.laporanProgress?.findMany
    ) {
      const daftarMingguanPaket = await tx.laporanProgress.findMany({
        where: {
          paketId: laporan.paketId,
          jenisLaporan: 'MINGGUAN_BOBOT',
        },
        select: {
          id: true,
          statusVerifikasi: true,
          dataTemplateSpesifik: true,
        },
      });
      const sudahAccKemajuanPptk = (daftarMingguanPaket || []).some((m: any) => {
        const spec =
          m?.dataTemplateSpesifik && typeof m.dataTemplateSpesifik === 'object'
            ? m.dataTemplateSpesifik
            : {};
        const wf =
          spec.tteWorkflow && typeof spec.tteWorkflow === 'object'
            ? spec.tteWorkflow
            : {};
        const verPptk =
          spec.verifikasiPptk && typeof spec.verifikasiPptk === 'object'
            ? spec.verifikasiPptk
            : {};
        return (
          Boolean(wf.ttePptk) ||
          verPptk.status === 'DISETUJUI' ||
          m.statusVerifikasi === 'DISETUJUI_PPK'
        );
      });

      if (!sudahAccKemajuanPptk) {
        throw new Error(
          'PPK belum memiliki otoritas menandatangani Laporan Bulanan atau Time Schedule sebelum PPTK memberikan ACC pada Laporan Mingguan Kemajuan Pekerjaan paket ini.',
        );
      }
    }

    const statusPrisma: StatusVerifikasiPrisma =
      input.statusVerifikasi === 'REVISI'
        ? 'PERLU_PERBAIKAN'
        : isPpk
          ? 'DISETUJUI_PPK'
          : isPenyedia
            ? 'TERKIRIM'
            : 'DITINJAU_PPTK';

    const workflowLama =
      (spesifikasiLama.tteWorkflow && typeof spesifikasiLama.tteWorkflow === 'object'
        ? spesifikasiLama.tteWorkflow
        : spesifikasiLama.tteWorkflowOultra29) &&
      typeof ((spesifikasiLama.tteWorkflow || spesifikasiLama.tteWorkflowOultra29) as Record<string, unknown>) === 'object'
        ? ((spesifikasiLama.tteWorkflow || spesifikasiLama.tteWorkflowOultra29) as Record<string, unknown>)
        : {};

    const ttePenyediaAktif = Boolean(isPenyedia && input.statusVerifikasi === 'DISETUJUI');
    const tandaTanganAktif = isKonsultan
      ? Boolean(input.tandaTanganKonsultan ?? input.statusVerifikasi === 'DISETUJUI')
      : Boolean(input.tandaTanganKonsultan);
    const ttePptkAktif = Boolean(
      input.ttePptk ?? (isPptkMurni && input.statusVerifikasi === 'DISETUJUI'),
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
              },
            }
          : {}),
        ...(isKonsultan
          ? {
              verifikasiKonsultanPengawas: {
                status: input.statusVerifikasi,
                signed: tandaTanganAktif,
                verifiedByUserId: input.verifikatorUserId,
                verifiedByRole: input.verifikatorRole,
                catatan: input.catatanVerifikator ?? null,
                updatedAt: timestampNow,
                forwardedTo:
                  input.statusVerifikasi === 'REVISI'
                    ? 'PENYEDIA'
                    : isWewenangPembantuPptk(laporan.jenisLaporan, jenisTemplateAsli)
                      ? 'PEMBANTU_PPTK_PENGAWAS_LAPANGAN'
                      : 'PPTK',
              },
            }
          : {}),
        ...(isPembantuAtauPengawasLapangan
          ? {
              verifikasiPembantuPptk: {
                status: input.statusVerifikasi,
                verifiedByUserId: input.verifikatorUserId,
                verifiedByRole: input.verifikatorRole,
                catatan: input.catatanVerifikator ?? null,
                updatedAt: timestampNow,
                forwardedTo: input.statusVerifikasi === 'REVISI' ? 'PENYEDIA' : 'PPTK',
              },
            }
          : {}),
        ...(isPptkMurni
          ? {
              verifikasiPptk: {
                status: input.statusVerifikasi,
                signed: ttePptkAktif,
                verifiedByUserId: input.verifikatorUserId,
                verifiedByRole: input.verifikatorRole,
                catatan: input.catatanVerifikator ?? null,
                updatedAt: timestampNow,
                forwardedTo: input.statusVerifikasi === 'REVISI' ? 'PENYEDIA' : 'PPK_MENGETAHUI',
              },
            }
          : {}),
        tteWorkflow: {
          ...workflowLama,
          lastStatus: statusPrisma,
          lastActorUserId: input.verifikatorUserId,
          lastActorRole: input.verifikatorRole,
          lastTahapAlur: tahap ?? (isKonsultan ? 'KONSULTAN_PENGAWAS' : null),
          lastCatatan: input.catatanVerifikator ?? null,
          updatedAt: timestampNow,
          tandaTanganKonsultan: tandaTanganAktif || Boolean(workflowLama.tandaTanganKonsultan),
          ttePptk: ttePptkAktif || Boolean(workflowLama.ttePptk),
          ttePpkMengetahui: ttePpkAktif || Boolean(workflowLama.ttePpkMengetahui),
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
        ? 'KEMBALI_KE_PENYEDIA_PERBAIKAN'
        : isPenyedia
          ? 'KONSULTAN_PENGAWAS_VERIFIKASI_TTE'
          : isKonsultan
            ? isWewenangPembantuPptk(laporan.jenisLaporan, jenisTemplateAsli)
              ? 'KIRIM_KE_PEMBANTU_PPTK_PENGAWAS_LAPANGAN'
              : 'PPTK_CHECKING_TTE'
            : isPembantuAtauPengawasLapangan
              ? 'PPTK_CHECKING_TTE'
              : !isPpk
                ? 'PPK_MENGETAHUI_TTE'
                : 'SELESAI_TTE_PPK_MENGETAHUI';

    const rantaiVerifikasi = buatNodeRantaiKuatOultra29({
      scopeKode: `${input.kodeBidang}-VER-${input.verifikatorRole}`,
      entitasTipe: 'VERIFIKASI_LAPORAN',
      entityId: input.laporanId,
      prevChainHash: laporan.chainHash ?? 'GENESIS-EREPORT',
      payloadRingkas: `STATUS:${statusPrisma}|TAHAP:${tahapBerikutnya}|VERIFIKATOR:${input.verifikatorUserId}|TTE_PENYEDIA:${ttePenyediaAktif}|TTD_KONSULTAN:${tandaTanganAktif}|TTE_PPTK:${ttePptkAktif}|TTE_PPK:${ttePpkAktif}|CATATAN:${input.catatanVerifikator ?? '-'}`,
    });

    dataUpdate.chainHash = rantaiVerifikasi.chainHash;

    const updated = await tx.laporanProgress.update({
      where: { id: input.laporanId },
      data: dataUpdate,
    });

    return {
      laporan: updated,
      catatanVerifikator: input.catatanVerifikator ?? null,
      rantaiVerifikasi,
    };
  };

  if (typeof db.$transaction === 'function') {
    return db.$transaction((tx: Record<string, any>) => jalankanVerifikasi(tx));
  }
  return jalankanVerifikasi(db);
}