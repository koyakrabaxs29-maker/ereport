// File: backend/src/modules/sipekak-integration/sipekak-push.service.ts | Developer ID: Oultra29

export interface KirimProgresSipEkakInput {
  sipekakPaketId: string;
  paketId?: string;
  kodePaket?: string;
  laporanId?: string;
  persentase?: number;
  statusVerifikasi?: string;
  tahapAlur?: string;
  catatan?: string;
  chainHash?: string;
}

export interface HasilKirimProgresSipEkak {
  terkirim: boolean;
  status: string;
  sipekakPaketId: string;
  chainHash?: string;
  pesanAman: string;
}

export class SipEkakPushServiceOultra29 {
  // Pengiriman progres ke SIPeKaK diputus agar e-Report berjalan mandiri tanpa panggilan eksternal.
  public async kirimProgresKeSipEkak(
    input: KirimProgresSipEkakInput,
  ): Promise<HasilKirimProgresSipEkak> {
    return {
      terkirim: false,
      status: 'SINKRONISASI_SIPKAK_DIPUTUS',
      sipekakPaketId: input.sipekakPaketId,
      chainHash: input.chainHash,
      pesanAman:
        'Sinkronisasi otomatis ke web app SIPeKaK dinonaktifkan (Oultra29); data tetap tercatat di e-Report.',
    };
  }
}