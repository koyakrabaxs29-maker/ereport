import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import {
  buatNodeRantaiKuatOultra29,
  type HasilRantaiIdOultra29,
} from '../../security/oultra29-chain-id.strong';

export type KodeBidangUploadOultra29 = 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';

export interface MetadataUploadDokumentasiOultra29 {
  kodeBidang?: KodeBidangUploadOultra29;
  paketId?: string;
  nomorLaporan?: string;
  judulFoto?: string;
  tahapProgres?: '0%' | '25%' | '50%' | '75%' | '100%' | 'PROGRES';
  persentaseSaatFoto?: number;
  latitude?: number | null;
  longitude?: number | null;
  lokasiDeskripsi?: string;
  keteranganTeknis?: string;
  prevChainHash?: string;
  uploaderUserId?: string;
}

export interface HasilUploadDokumentasiOultra29 {
  namaFileTersimpan: string;
  pathRelatif: string;
  urlFile: string;
  mimeType: string;
  ukuranByte: number;
  sha256: string;
  chainId: string;
  chainHash: string;
  prevChainHash: string;
  rantaiDokumentasi: HasilRantaiIdOultra29;
  metadata: {
    kodeBidang: KodeBidangUploadOultra29;
    paketId: string;
    nomorLaporan: string;
    judulFoto: string;
    tahapProgres: string;
    persentaseSaatFoto: number;
    latitude: number | null;
    longitude: number | null;
    lokasiDeskripsi: string | null;
    keteranganTeknis: string | null;
  };
  developerId: 'Oultra29';
}

const MIME_KE_EKSTENSI_OULTRA29: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAKS_UKURAN_FILE_BYTE = 10 * 1024 * 1024; // 10 MB

function ekstrakChainIdDokOultra29(rantai: HasilRantaiIdOultra29): string {
  const rec = rantai as unknown as Record<string, unknown>;
  const nilai =
    rec.chainId ?? rec.rantaiId ?? rec.nodeId ?? rec.id ?? rantai.chainHash;
  return String(nilai);
}

export class DokumentasiUploadServiceOultra29 {
  private readonly rootUploadDir: string;

  constructor(uploadRootOverride?: string) {
    this.rootUploadDir = resolve(
      uploadRootOverride ??
        process.env.OULTRA29_UPLOAD_DIR ??
        join(process.cwd(), 'uploads', 'dokumentasi-pekerjaan'),
    );
  }

  public async simpanFotoDanRantai(params: {
    buffer: Buffer;
    filenameAsli: string;
    mimeType: string;
    meta: MetadataUploadDokumentasiOultra29;
  }): Promise<HasilUploadDokumentasiOultra29> {
    if (!params.buffer || params.buffer.length === 0) {
      throw new Error('Berkas foto dokumentasi kosong.');
    }
    if (params.buffer.length > MAKS_UKURAN_FILE_BYTE) {
      throw new Error('Ukuran berkas foto melebihi batas maksimum 10 MB.');
    }

    const mimeNormalized = params.mimeType.toLowerCase().trim();
    const extDariMime = MIME_KE_EKSTENSI_OULTRA29[mimeNormalized];
    const extDariNama = extname(params.filenameAsli || '').toLowerCase();
    const ekstensiFinal =
      extDariMime ??
      (['.jpg', '.jpeg', '.png', '.webp'].includes(extDariNama)
        ? extDariNama === '.jpeg'
          ? '.jpg'
          : extDariNama
        : null);

    if (!ekstensiFinal) {
      throw new Error(
        `Format berkas '${params.mimeType}' tidak didukung. Gunakan JPG, PNG, atau WEBP.`,
      );
    }

    const kodeBidang: KodeBidangUploadOultra29 = params.meta.kodeBidang ?? 'SDA';
    const sekarang = new Date();
    const tahun = String(sekarang.getFullYear());
    const bulan = String(sekarang.getMonth() + 1).padStart(2, '0');

    const sha256 = createHash('sha256').update(params.buffer).digest('hex');
    const stemHash = sha256.slice(0, 16);
    const namaFileTersimpan = `OULTRA29-${kodeBidang}-${sekarang.getTime()}-${stemHash}${ekstensiFinal}`;

    const folderTujuan = join(this.rootUploadDir, kodeBidang, tahun, bulan);
    await mkdir(folderTujuan, { recursive: true });

    const pathFisik = join(folderTujuan, namaFileTersimpan);
    await writeFile(pathFisik, params.buffer);

    const pathRelatif = `${kodeBidang}/${tahun}/${bulan}/${namaFileTersimpan}`;
    const urlFile = `/api/v1/dokumentasi/file/${pathRelatif}`;

    const paketId = (params.meta.paketId ?? 'TANPA-PAKET').trim();
    const nomorLaporan = (params.meta.nomorLaporan ?? 'DRAFT-LAPORAN').trim();
    const judulFoto =
      (params.meta.judulFoto ?? params.filenameAsli ?? namaFileTersimpan).trim();
    const tahapProgres = params.meta.tahapProgres ?? 'PROGRES';
    const persentaseSaatFoto = Number(params.meta.persentaseSaatFoto ?? 0);
    const prevChainHash =
      (params.meta.prevChainHash ?? 'GENESIS-OULTRA29').trim() ||
      'GENESIS-OULTRA29';

    const rantaiDokumentasi: HasilRantaiIdOultra29 = buatNodeRantaiKuatOultra29({
      scopeKode: `${kodeBidang}-DOK-UPLOAD`,
      entitasTipe: 'DOKUMENTASI_PEKERJAAN',
      entityId: `${paketId}:${nomorLaporan}:${namaFileTersimpan}`,
      prevChainHash,
      payloadRingkas: [
        `FILE:${namaFileTersimpan}`,
        `SHA256:${sha256}`,
        `TAHAP:${tahapProgres}`,
        `PROGRES:${persentaseSaatFoto}%`,
        `GPS:${params.meta.latitude ?? 0},${params.meta.longitude ?? 0}`,
        `USER:${params.meta.uploaderUserId ?? 'SYSTEM'}`,
      ].join('|'),
    });

    const chainId = ekstrakChainIdDokOultra29(rantaiDokumentasi);

    return {
      namaFileTersimpan,
      pathRelatif,
      urlFile,
      mimeType: mimeNormalized,
      ukuranByte: params.buffer.length,
      sha256,
      chainId,
      chainHash: rantaiDokumentasi.chainHash,
      prevChainHash,
      rantaiDokumentasi,
      metadata: {
        kodeBidang,
        paketId,
        nomorLaporan,
        judulFoto,
        tahapProgres,
        persentaseSaatFoto,
        latitude:
          typeof params.meta.latitude === 'number' && Number.isFinite(params.meta.latitude)
            ? params.meta.latitude
            : null,
        longitude:
          typeof params.meta.longitude === 'number' && Number.isFinite(params.meta.longitude)
            ? params.meta.longitude
            : null,
        lokasiDeskripsi: params.meta.lokasiDeskripsi?.trim() || null,
        keteranganTeknis: params.meta.keteranganTeknis?.trim() || null,
      },
      developerId: 'Oultra29',
    };
  }

  public selesaikanPathBerkasAman(pathRelatifWildcard: string): string | null {
    const dibersihkan = pathRelatifWildcard.replace(/^\/+/, '').replace(/\\/g, '/');
    if (!dibersihkan || dibersihkan.includes('..')) {
      return null;
    }
    const targetAbsolut = resolve(this.rootUploadDir, dibersihkan);
    if (!targetAbsolut.startsWith(this.rootUploadDir)) {
      return null;
    }
    return targetAbsolut;
  }
}