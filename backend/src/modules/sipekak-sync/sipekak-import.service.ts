import { PrismaClient } from '@prisma/client';
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/oultra29-chain-id.strong';

export interface PaketSipEkakMasuk {
  sipekakPaketId: string;
  kodePaket: string;
  namaPaket: string;
  kodeBidang: 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
  tahunAnggaran: number;
  nilaiKontrak?: number | null;
  lokasiPekerjaan?: string | null;
  ppkUserId?: string | null;
  pptkUserId?: string | null;
  pengawasUserId?: string | null;
}

export interface PenetapanJenjangInput {
  paketId: string;
  ppkUserId?: string | null;
  pptkUserId?: string | null;
  pengawasUserId?: string | null;
  catatanPenetapan?: string | null;
  diperbaruiOlehUserId: string;
}

export interface HasilImporPaketOultra29 {
  paket: Record<string, unknown>;
  rantaiId: HasilRantaiIdOultra29;
  sumber: 'SIPeKaK';
  developerId: 'Oultra29';
}

export class SipEkakImportServiceOultra29 {
  constructor(private readonly prisma: PrismaClient) {}

  private async ambilChainIdTerakhirPaket(paketId: string): Promise<string | null> {
    const db = this.prisma as unknown as Record<string, any>;
    if (db.rantaiAuditOultra29?.findFirst) {
      const terakhir = await db.rantaiAuditOultra29.findFirst({
        where: { paketId },
        orderBy: { createdAt: 'desc' },
      });
      return terakhir?.publicChainId ?? null;
    }
    return null;
  }

  private async catatNodeAuditRantai(
    tx: any,
    params: {
      paketId: string;
      scopeKode: string;
      entityId: string;
      previousChainId: string | null;
      payloadRingkas: string;
      actorUserId: string;
    },
  ): Promise<HasilRantaiIdOultra29> {
    const node = buatNodeRantaiKuatOultra29({
      scopeKode: params.scopeKode,
      entitasTipe: 'PAKET_PEKERJAAN',
      entityId: params.entityId,
      paketRef: params.paketId,
      previousChainId: params.previousChainId,
      payloadRingkas: params.payloadRingkas,
    });

    if (tx.rantaiAuditOultra29?.create) {
      await tx.rantaiAuditOultra29.create({
        data: {
          paketId: params.paketId,
          scopeKode: params.scopeKode,
          publicChainId: node.publicChainId,
          previousChainId: node.previousChainId,
          nonce: node.nonce,
          digestHex: node.digestHex,
          actorUserId: params.actorUserId,
          developerId: 'Oultra29',
        },
      });
    }

    return node;
  }

  private async validasiPenetapanUserJenjang(
    tx: any,
    input: {
      bidangId: string;
      ppkUserId?: string | null;
      pptkUserId?: string | null;
      pengawasUserId?: string | null;
    },
  ): Promise<void> {
    const ids = [
      { id: input.ppkUserId, label: 'PPK' },
      { id: input.pptkUserId, label: 'PPTK' },
      { id: input.pengawasUserId, label: 'Pengawas Lapangan' },
    ].filter((item): item is { id: string; label: string } => Boolean(item.id));

    if (ids.length === 0 || !tx.user?.findMany) {
      return;
    }

    const users = await tx.user.findMany({
      where: { id: { in: ids.map((item) => item.id) } },
      select: { id: true, namaLengkap: true, role: true, bidangId: true, isActive: true },
    });

    const userMap = new Map<string, any>(users.map((u: any) => [u.id, u]));

    for (const target of ids) {
      const user = userMap.get(target.id);
      if (!user) {
        throw new Error(`Pengguna untuk ${target.label} (${target.id}) tidak ditemukan.`);
      }
      if (user.isActive === false) {
        throw new Error(`Akun ${target.label} (${user.namaLengkap}) sedang nonaktif.`);
      }
      if (user.bidangId && user.bidangId !== input.bidangId) {
        throw new Error(
          `Pengguna ${user.namaLengkap} tidak berada pada bidang paket yang sama.`,
        );
      }
    }
  }

  public async imporPaketDariSipEkak(
    input: PaketSipEkakMasuk,
    actorUserId: string,
  ): Promise<HasilImporPaketOultra29> {
    const prevChainId = await this.ambilChainIdTerakhirPaket(input.sipekakPaketId);

    return this.prisma.$transaction(async (tx: any): Promise<HasilImporPaketOultra29> => {
      const bidang = await tx.bidangUnit.findUnique({
        where: { kode: input.kodeBidang },
      });

      if (!bidang) {
        throw new Error(`Bidang DPUPR Kabupaten Karimun dengan kode '${input.kodeBidang}' tidak ditemukan.`);
      }

      await this.validasiPenetapanUserJenjang(tx, {
        bidangId: bidang.id,
        ppkUserId: input.ppkUserId,
        pptkUserId: input.pptkUserId,
        pengawasUserId: input.pengawasUserId,
      });

      const paketTersimpan = await tx.paketPekerjaan.upsert({
        where: { sipekakPaketId: input.sipekakPaketId },
        update: {
          kodePaket: input.kodePaket.trim(),
          namaPaket: input.namaPaket.trim(),
          bidangId: bidang.id,
          tahunAnggaran: input.tahunAnggaran,
          nilaiKontrak: input.nilaiKontrak ?? undefined,
          lokasiPekerjaan: input.lokasiPekerjaan ?? undefined,
          ppkUserId: input.ppkUserId !== undefined ? input.ppkUserId : undefined,
          pptkUserId: input.pptkUserId !== undefined ? input.pptkUserId : undefined,
          pengawasUserId:
            input.pengawasUserId !== undefined ? input.pengawasUserId : undefined,
          sinkronSipEkakAt: new Date(),
          developerId: 'Oultra29',
        },
        create: {
          sipekakPaketId: input.sipekakPaketId.trim(),
          kodePaket: input.kodePaket.trim(),
          namaPaket: input.namaPaket.trim(),
          bidangId: bidang.id,
          tahunAnggaran: input.tahunAnggaran,
          nilaiKontrak: input.nilaiKontrak ?? null,
          lokasiPekerjaan: input.lokasiPekerjaan ?? null,
          ppkUserId: input.ppkUserId ?? null,
          pptkUserId: input.pptkUserId ?? null,
          pengawasUserId: input.pengawasUserId ?? null,
          statusPelaksanaan: 'AKTIF',
          sinkronSipEkakAt: new Date(),
          developerId: 'Oultra29',
        },
        include: {
          bidang: true,
          ppkUser: { select: { id: true, namaLengkap: true, nip: true, role: true } },
          pptkUser: { select: { id: true, namaLengkap: true, nip: true, role: true } },
          pengawasUser: {
            select: { id: true, namaLengkap: true, nip: true, role: true },
          },
        },
      });

      const rantaiId = await this.catatNodeAuditRantai(tx, {
        paketId: paketTersimpan.id,
        scopeKode: `PKT-${input.kodeBidang}`,
        entityId: paketTersimpan.id,
        previousChainId: prevChainId,
        payloadRingkas: [
          `SIPeKaK:${input.sipekakPaketId}`,
          `KODE:${input.kodePaket}`,
          `TA:${input.tahunAnggaran}`,
          `PPK:${input.ppkUserId ?? '-'}`,
          `PPTK:${input.pptkUserId ?? '-'}`,
          `PENGAWAS:${input.pengawasUserId ?? '-'}`,
        ].join('|'),
        actorUserId,
      });

      return {
        paket: {
          ...paketTersimpan,
          chainIdTerakhir: rantaiId.publicChainId,
        },
        rantaiId,
        sumber: 'SIPeKaK' as const,
        developerId: 'Oultra29' as const,
      };
    });
  }

  public async tetapkanJenjangPaket(
    input: PenetapanJenjangInput,
  ): Promise<HasilImporPaketOultra29> {
    const prevChainId = await this.ambilChainIdTerakhirPaket(input.paketId);

    return this.prisma.$transaction(async (tx: any): Promise<HasilImporPaketOultra29> => {
      const paketAda = await tx.paketPekerjaan.findUnique({
        where: { id: input.paketId },
        include: { bidang: true },
      });

      if (!paketAda) {
        throw new Error(`Paket pekerjaan dengan ID '${input.paketId}' tidak ditemukan.`);
      }

      const nextPpkId =
        input.ppkUserId !== undefined ? input.ppkUserId : paketAda.ppkUserId;
      const nextPptkId =
        input.pptkUserId !== undefined ? input.pptkUserId : paketAda.pptkUserId;
      const nextPengawasId =
        input.pengawasUserId !== undefined
          ? input.pengawasUserId
          : paketAda.pengawasUserId;

      await this.validasiPenetapanUserJenjang(tx, {
        bidangId: paketAda.bidangId,
        ppkUserId: nextPpkId,
        pptkUserId: nextPptkId,
        pengawasUserId: nextPengawasId,
      });

      const paketTerupdate = await tx.paketPekerjaan.update({
        where: { id: input.paketId },
        data: {
          ppkUserId: nextPpkId,
          pptkUserId: nextPptkId,
          pengawasUserId: nextPengawasId,
          catatanJenjang: input.catatanPenetapan ?? paketAda.catatanJenjang ?? null,
          developerId: 'Oultra29',
        },
        include: {
          bidang: true,
          ppkUser: { select: { id: true, namaLengkap: true, nip: true, role: true } },
          pptkUser: { select: { id: true, namaLengkap: true, nip: true, role: true } },
          pengawasUser: {
            select: { id: true, namaLengkap: true, nip: true, role: true },
          },
        },
      });

      const kodeBidang = paketAda.bidang?.kode ?? 'UMUM';
      const rantaiId = await this.catatNodeAuditRantai(tx, {
        paketId: paketTerupdate.id,
        scopeKode: `JEN-${kodeBidang}`,
        entityId: paketTerupdate.id,
        previousChainId: prevChainId,
        payloadRingkas: [
          `SET-JENJANG:${paketTerupdate.kodePaket}`,
          `PPK:${nextPpkId ?? '-'}`,
          `PPTK:${nextPptkId ?? '-'}`,
          `PENGAWAS:${nextPengawasId ?? '-'}`,
          `CATATAN:${input.catatanPenetapan ?? '-'}`,
        ].join('|'),
        actorUserId: input.diperbaruiOlehUserId,
      });

      return {
        paket: {
          ...paketTerupdate,
          chainIdTerakhir: rantaiId.publicChainId,
        },
        rantaiId,
        sumber: 'SIPeKaK' as const,
        developerId: 'Oultra29' as const,
      };
    });
  }
}