// Developer ID: Oultra29
import type { ComputedRef } from 'vue';

export interface PaketPekerjaanOultra29 {
  id: string;
  kodePaket: string;
  namaPaket: string;
  kodeBidang: string;
  lokasiPekerjaan?: string | null;
  tahunAnggaran?: number;
  nilaiKontrak?: number | string;
  ppkUserId?: string | null;
  pptkUserId?: string | null;
  pengawasUserId?: string | null;
  ppk?: { id: string; namaLengkap: string; nip: string } | null;
  pptk?: { id: string; namaLengkap: string; nip: string } | null;
  pengawas?: { id: string; namaLengkap: string; nip: string } | null;
}

export declare function usePaketStoreOultra29(): {
  state: {
    daftarPaket: PaketPekerjaanOultra29[];
    paketTerpilihId: string;
    loading: boolean;
    error: string | null;
  };
  paketAktif: ComputedRef<PaketPekerjaanOultra29 | null>;
  pilihPaket: (paketId: string) => void;
  muatDaftarPaket: (kodeBidang?: string) => Promise<void>;
};
