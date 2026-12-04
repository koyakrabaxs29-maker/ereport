import { createHmac } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/oultra29-chain-id.strong';

export interface KirimProgresSipEkakInput {
  paketId: string;
  sipekakPaketId: string;
  kodeBidang: 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
  persentaseFisik: number;
  persentaseKeuangan?: number;
  ringkasanLaporan: string;
  actorUserId: string;
}

export interface HasilKirimProgresSipEkak {
  terkirim: boolean;
  statusHttp: number | null;
  rantaiId: HasilRantaiIdOultra29;
  sipekakPaketId: string;
  developerId: 'Oultra29';
}

export class SipEkakPushServiceOultra29 {
  constructor(private readonly prisma: PrismaClient) {}

  private async ambilChainIdTerakhir(paketId: string): Promise<string | null> {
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

  public async kirimProgresKeSipEkak(
    input: KirimProgresSipEkakInput,
  ): Promise<HasilKirimProgresSipEkak> {
    const prevChainId = await this.ambilChainIdTerakhir(input.paketId);

    const rantaiId = buatNodeRantaiKuatOultra29({
      scopeKode: `PRG-${input.kodeBidang}`,
      entitasTipe: 'PROGRES_SIPeKaK',
      entityId: input.paketId,
      paketRef: input.sipekakPaketId,
      previousChainId: prevChainId,
      payloadRingkas: [
        `SIPeKaK:${input.sipekakPaketId}`,
        `FISIK:${input.persentaseFisik}%`,
        `KEU:${input.persentaseKeuangan ?? 0}%`,
        `LAP:${input.ringkasanLaporan}`,
      ].join('|'),
    });

    const db = this.prisma as unknown as Record<string, any>;
    if (db.rantaiAuditOultra29?.create) {
      await db.rantaiAuditOultra29.create({
        data: {
          paketId: input.paketId,
          scopeKode: `PRG-${input.kodeBidang}`,
          publicChainId: rantaiId.publicChainId,
          previousChainId: rantaiId.previousChainId,
          nonce: rantaiId.nonce,
          digestHex: rantaiId.digestHex,
          actorUserId: input.actorUserId,
          developerId: 'Oultra29',
        },
      });
    }

    const endpoint = (process.env.SIPEKAK_PUSH_URL ?? '').trim();
    const secret = (process.env.OULTRA29_CHAIN_SECRET_KEY ?? '').trim();

    if (!endpoint || typeof fetch !== 'function') {
      return {
        terkirim: false,
        statusHttp: null,
        rantaiId,
        sipekakPaketId: input.sipekakPaketId,
        developerId: 'Oultra29',
      };
    }

    const payloadBody = JSON.stringify({
      sumber: 'e-Report-DPUPR-Karimun',
      sipekakPaketId: input.sipekakPaketId,
      paketId: input.paketId,
      kodeBidang: input.kodeBidang,
      persentaseFisik: input.persentaseFisik,
      persentaseKeuangan: input.persentaseKeuangan ?? 0,
      ringkasanLaporan: input.ringkasanLaporan,
      chainId: rantaiId.publicChainId,
      chainDigest: rantaiId.digestHex,
      developerId: 'Oultra29',
    });

    const signature = secret
      ? createHmac('sha256', secret).update(payloadBody).digest('hex')
      : '';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Oultra29-Chain-Id': rantaiId.publicChainId,
        'X-Oultra29-Signature': signature,
      },
      body: payloadBody,
    });

    return {
      terkirim: response.ok,
      statusHttp: response.status,
      rantaiId,
      sipekakPaketId: input.sipekakPaketId,
      developerId: 'Oultra29',
    };
  }
}