import { createHmac } from 'node:crypto';

export interface PayloadPushProgresSipekakOultra29 {
  sipekakPaketId: string;
  kodeBidang: 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';
  jenisLaporan: string;
  nomorLaporan: string;
  progresFisikPersen: number;
  progresKeuanganPersen: number;
  catatanProgres: string;
  eReportChainId: string;
  eReportChainHash: string;
}

export interface HasilPushProgresSipekakOultra29 {
  status: 'TERKIRIM' | 'DIANTREKAN_LOKAL';
  sipekakPaketId: string;
  endpoint: string;
  signatureHmac: string;
  timestamp: string;
  developerId: 'Oultra29';
}

export async function pushProgresKeSipekakOultra29(
  payload: PayloadPushProgresSipekakOultra29,
): Promise<HasilPushProgresSipekakOultra29> {
  const baseUrl = (
    process.env.SIPEKAK_API_URL ?? 'http://127.0.0.1:3000/api/v1/integrasi/ereport/progres'
  ).trim();
  const sharedSecret = (
    process.env.OULTRA29_SIPEKAK_SHARED_SECRET ??
    process.env.OULTRA29_CHAIN_SECRET_KEY ??
    'Oultra29-SIPeKaK-Karimun-Shared-Secret-2026'
  ).trim();

  const bodyStr = JSON.stringify({
    ...payload,
    sumber: 'E_REPORT_DPUPR_KARIMUN',
    developerId: 'Oultra29',
  });

  const signatureHmac = createHmac('sha256', sharedSecret)
    .update(bodyStr)
    .digest('hex');

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-oultra29-signature': signatureHmac,
        'x-oultra29-developer': 'Oultra29',
      },
      body: bodyStr,
      signal: controller.signal,
    });
    clearTimeout(timer);

    return {
      status: res.ok ? 'TERKIRIM' : 'DIANTREKAN_LOKAL',
      sipekakPaketId: payload.sipekakPaketId,
      endpoint: baseUrl,
      signatureHmac,
      timestamp: new Date().toISOString(),
      developerId: 'Oultra29',
    };
  } catch {
    return {
      status: 'DIANTREKAN_LOKAL',
      sipekakPaketId: payload.sipekakPaketId,
      endpoint: baseUrl,
      signatureHmac,
      timestamp: new Date().toISOString(),
      developerId: 'Oultra29',
    };
  }
}