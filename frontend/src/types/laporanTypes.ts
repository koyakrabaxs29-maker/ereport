// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Definisi Tipe & Konstanta Resmi Form Laporan DPUPR
// ============================================================================

export const DEVELOPER_ID_OULTRA29 = "Oultra29" as const;

export type KodeBidangDPUPR = "BM" | "BK" | "CK" | "SDA" | "TR";

export type JenisTemplateLaporanDPUPR =
  | "LAPORAN_HARIAN"
  | "LAPORAN_MINGGUAN_TENAGA_KERJA"
  | "LAPORAN_MINGGUAN"
  | "LAPORAN_BULANAN"
  | "TIME_SCHEDULE";

export interface ItemDokumentasiOultra29 {
  idLokal: string;
  judulFoto: string;
  tahapProgres: "0%" | "25%" | "50%" | "75%" | "100%" | "PROGRES";
  persentaseSaatFoto: number;
  urlFile: string;
  sha256: string;
  chainId: string;
  chainHash: string;
  latitude: number | null;
  longitude: number | null;
  lokasiDeskripsi: string;
  keteranganTeknis: string;
  statusUpload: "TERUNGGAH" | "LOKAL_FALLBACK";
}

export interface FormLaporanPropsOultra29 {
  apiBaseUrl: string;
  accessToken: string;
  defaultKodeBidang: KodeBidangDPUPR;
  lockBidang: boolean;
  paketAktif?: Record<string, any> | null;
  namaPelapor: string;
  nipPelapor: string;
  jabatanPelapor: string;
}

export const DAFTAR_BIDANG_LAPORAN: Record<
  KodeBidangDPUPR,
  {
    kode: KodeBidangDPUPR;
    nama: string;
    kepalaBidang: string;
    nipKabid: string;
  }
> = {
  BM: {
    kode: "BM",
    nama: "Bidang Bina Marga",
    kepalaBidang: "Hendra Wijaya, ST, MT",
    nipKabid: "197903142005011006",
  },
  BK: {
    kode: "BK",
    nama: "Bidang Bina Konstruksi",
    kepalaBidang: "Rina Marlina, ST",
    nipKabid: "198108202006042009",
  },
  CK: {
    kode: "CK",
    nama: "Bidang Cipta Karya",
    kepalaBidang: "Dedi Kurniawan, ST, M.Si",
    nipKabid: "197811022003121004",
  },
  SDA: {
    kode: "SDA",
    nama: "Bidang Sumber Daya Air",
    kepalaBidang: "Zulkifli Rahman, ST",
    nipKabid: "198004192005011009",
  },
  TR: {
    kode: "TR",
    nama: "Bidang Tata Ruang",
    kepalaBidang: "Siti Rahmah, ST, M.PWK",
    nipKabid: "198302112008012011",
  },
};

export const DAFTAR_TEMPLATE_LAPORAN: Array<{
  kode: JenisTemplateLaporanDPUPR;
  judulResmi: string;
  kodeDokumen: string;
}> = [
  {
    kode: "LAPORAN_HARIAN",
    judulResmi: "Laporan Harian",
    kodeDokumen: "FRM-DPUPR-KRM-01",
  },
  {
    kode: "LAPORAN_MINGGUAN_TENAGA_KERJA",
    judulResmi: "Laporan Mingguan Tenaga Kerja",
    kodeDokumen: "FRM-DPUPR-KRM-02B",
  },
  {
    kode: "LAPORAN_MINGGUAN",
    judulResmi: "Laporan Mingguan Kemajuan Pekerjaan",
    kodeDokumen: "FRM-DPUPR-KRM-02A",
  },
  {
    kode: "LAPORAN_BULANAN",
    judulResmi: "Laporan Bulanan",
    kodeDokumen: "FRM-DPUPR-KRM-03",
  },
  {
    kode: "TIME_SCHEDULE",
    judulResmi: "Time Schedule",
    kodeDokumen: "TIME-SCHEDULE",
  },
];

