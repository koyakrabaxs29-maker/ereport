// File: backend/src/modules/sipekak-sync/sipekak-progress-push.service.ts | Developer ID: Oultra29
import { createHmac } from 'node:crypto';
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/oultra29-chain-id.strong';

export interface PayloadProgresKeSipkak {
  paketId?: string;
  sipekakPaketId?: string;
  kodePaket?: string;
  kodeBidang?: string;
  jenisTemplate?: string;
  persentaseFisik?: number;
  persentaseKeuangan?: number;
  ringkasanLaporan?: string;
  chainIdSebelumnya?: string | null;
  actorUserId?: string;
  [key: string]: unknown;
}

export interface HasilKirimKemajuanSipkak {
  terkirim: boolean;
  berhasil: boolean;
  statusHttp: number | null;
  pesanAman: string;
  eventId: string;
  rantaiId: HasilRantaiIdOultra29;
  developerId: 'Oultra29';
}

export function susunEventIdOultra29(
  payload: PayloadProgresKeSipkak = {},
  rantaiId?: HasilRantaiIdOultra29,
): string {
  const bidang = String(payload.kodeBidang ?? 'UMUM').toUpperCase();
  const paketRef = String(
    payload.sipekakPaketId ?? payload.kodePaket ?? payload.paketId ?? 'PKT',
  ).replace(/[^A-Za-z0-9_-]/g, '');
  const suffix = rantaiId?.publicChainId
    ? rantaiId.publicChainId.slice(-12)
    : Date.now().toString(36).toUpperCase();

  return `O29EVT-${bidang}-${paketRef}-${suffix}`;
}

export async function kirimKemajuanKeSipkakOtomatis(
  payload: PayloadProgresKeSipkak = {},
): Promise<HasilKirimKemajuanSipkak> {
  const kodeBidang = String(payload.kodeBidang ?? 'UMUM').toUpperCase();
  const entityId = String(
    payload.paketId ?? payload.sipekakPaketId ?? payload.kodePaket ?? 'LAP-OULTRA29',
  );
  const paketRef = payload.sipekakPaketId
    ? String(payload.sipekakPaketId)
    : payload.kodePaket
      ? String(payload.kodePaket)
      : undefined;

  const rantaiId = buatNodeRantaiKuatOultra29({
    scopeKode: `PRG-${kodeBidang}`,
    entitasTipe: 'LAPORAN_PROGRES',
    entityId,
    paketRef,
    previousChainId: payload.chainIdSebelumnya ?? null,
    payloadRingkas: [
      `FISIK:${payload.persentaseFisik ?? 0}%`,
      `KEU:${payload.persentaseKeuangan ?? 0}%`,
      `TPL:${payload.jenisTemplate ?? 'UMUM'}`,
      `RINGKAS:${String(payload.ringkasanLaporan ?? '').slice(0, 140)}`,
    ].join('|'),
  });

  const eventId = susunEventIdOultra29(payload, rantaiId);
  const endpoint = (process.env.SIPEKAK_PUSH_URL ?? '').trim();
  const secret = (process.env.OULTRA29_CHAIN_SECRET_KEY ?? '').trim();

  if (!endpoint || typeof fetch !== 'function') {
    return {
      terkirim: false,
      berhasil: false,
      statusHttp: null,
      pesanAman: 'Endpoint SIPeKaK belum dikonfigurasi; node rantai Oultra29 tersimpan lokal.',
      eventId,
      rantaiId,
      developerId: 'Oultra29',
    };
  }

  const bodyJson = JSON.stringify({
    eventId,
    sumber: 'e-Report-DPUPR-Karimun',
    payload,
    chainId: rantaiId.publicChainId,
    chainDigest: rantaiId.digestHex,
    developerId: 'Oultra29',
  });

  const signature = secret
    ? createHmac('sha256', secret).update(bodyJson).digest('hex')
    : '';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Oultra29-Event-Id': eventId,
        'X-Oultra29-Chain-Id': rantaiId.publicChainId,
        'X-Oultra29-Signature': signature,
      },
      body: bodyJson,
    });

    return {
      terkirim: response.ok,
      berhasil: response.ok,
      statusHttp: response.status,
      pesanAman: response.ok
        ? `Progres berhasil dikirim ke SIPeKaK (HTTP ${response.status}).`
        : `Pengiriman ke SIPeKaK mengembalikan status HTTP ${response.status}.`,
      eventId,
      rantaiId,
      developerId: 'Oultra29',
    };
  } catch {
    return {
      terkirim: false,
      berhasil: false,
      statusHttp: null,
      pesanAman: 'Koneksi ke endpoint SIPeKaK gagal; node rantai Oultra29 tetap tercatat.',
      eventId,
      rantaiId,
      developerId: 'Oultra29',
    };
  }
}