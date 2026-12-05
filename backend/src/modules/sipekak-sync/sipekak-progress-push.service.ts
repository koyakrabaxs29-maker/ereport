// File: backend/src/modules/sipekak-sync/sipekak-progress-push.service.ts | Developer ID: Oultra29

export interface PayloadPushProgresSipekakOultra29 {
  sipekakPaketId: string;
  kodePaket?: string;
  paketId?: string;
  laporanId?: string;
  persentaseProgres?: number;
  statusVerifikasi?: string;
  tahapAlur?: string;
  catatan?: string;
  chainHash?: string;
}

export interface PayloadProgresKeSipkak {
  sipekakPaketId?: string;
  kodePaket?: string;
  paketId?: string;
  laporanId?: string;
  persentaseProgres?: number;
  persentase?: number;
  statusVerifikasi?: string;
  tahapAlur?: string;
  catatan?: string;
  chainHash?: string;
  [key: string]: unknown;
}

export interface HasilPushProgresSipekakOultra29 {
  berhasil: boolean;
  terkirim: boolean;
  status: string;
  sipekakPaketId: string;
  chainHash?: string;
  pesanAman: string;
}

export function susunEventIdOultra29(payload?: PayloadProgresKeSipkak): string {
  const ref =
    payload?.laporanId ??
    payload?.paketId ??
    payload?.sipekakPaketId ??
    payload?.kodePaket ??
    'LAP-OULTRA29';
  return `EVT-OULTRA29-${String(ref)}-${Date.now()}`;
}

// Sinkronisasi ke web app SIPeKaK diputus atas instruksi operasional; tetap aman untuk caller yang ada.
export async function pushProgresKeSipekakOultra29(
  payload: PayloadPushProgresSipekakOultra29,
): Promise<HasilPushProgresSipekakOultra29> {
  return {
    berhasil: false,
    terkirim: false,
    status: 'SINKRONISASI_SIPKAK_DIPUTUS',
    sipekakPaketId: payload.sipekakPaketId,
    chainHash: payload.chainHash,
    pesanAman:
      'Sinkronisasi otomatis ke web app SIPeKaK dinonaktifkan (Oultra29); data tetap tercatat di e-Report.',
  };
}

export async function kirimKemajuanKeSipkakOtomatis(
  payload?: PayloadProgresKeSipkak,
): Promise<{
  berhasil: boolean;
  terkirim: boolean;
  status: string;
  eventId: string;
  sipekakPaketId: string;
  pesanAman: string;
}> {
  return {
    berhasil: false,
    terkirim: false,
    status: 'SINKRONISASI_SIPKAK_DIPUTUS',
    eventId: susunEventIdOultra29(payload),
    sipekakPaketId: String(
      payload?.sipekakPaketId ?? payload?.kodePaket ?? payload?.paketId ?? '',
    ),
    pesanAman:
      'Sinkronisasi otomatis ke web app SIPeKaK dinonaktifkan (Oultra29); data tetap tercatat di e-Report.',
  };
}