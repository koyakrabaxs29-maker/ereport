import { createHash } from 'node:crypto';
// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Service RAB Kontrak/SPK & Kalkulasi Realisasi CK/SDA
// ============================================================================

import { PrismaClient } from '@prisma/client';
import { buatNodeRantaiKuatOultra29 } from '../../security/oultra29-chain-id.strong';

export interface InputItemRabOultra29 {
  urutan?: number;
  kategoriDivisi: string;
  nomorMataPembayaran?: string | null;
  uraianPekerjaan: string;
  satuan: string;
  volumeKontrak: number;
  hargaSatuanKontrak: number;
}

export interface SimpanRabKontrakInput {
  paketId: string;
  nomorSpkKontrak: string;
  tanggalSpkKontrak: string;
  namaPenyediaJasa?: string | null;
  namaPelaksanaTeknis?: string | null;
  namaKonsultanPengawas?: string | null;
  namaSupervisiEngineering?: string | null;
  statusRab?: string;
  dibuatOlehUserId?: string;
  items: InputItemRabOultra29[];
}

const generateChainHashOultra29 = (payload: unknown): string =>
  createHash("sha256").update(JSON.stringify(payload) + "|Oultra29").digest("hex");
const isUuidOultra29 = (val: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val.trim());

export class RabKontrakServiceOultra29 {
  constructor(private readonly prisma: PrismaClient) {}

  public async simpanAtauPerbaruiRabPaket(input: SimpanRabKontrakInput) {
    const db = this.prisma as unknown as Record<string, any>;

    const paket = await db.paketPekerjaan.findFirst({
      where: {
        ...(isUuidOultra29(input.paketId) ? { id: input.paketId } : { OR: [{ kodePaket: input.paketId }, { sipkakPaketId: input.paketId }] }),
      },
      include: { bidang: true },
    });

    if (!paket) {
      throw new Error(`Paket pekerjaan '${input.paketId}' tidak ditemukan.`);
    }

    const itemsDenganHarga = input.items.map((item, idx) => {
      const vol = Number(item.volumeKontrak || 0);
      const hargaSatuan = Number(item.hargaSatuanKontrak || 0);
      const jumlahHarga = Number((vol * hargaSatuan).toFixed(2));
      return {
        urutan: item.urutan ?? idx + 1,
        kategoriDivisi: item.kategoriDivisi.trim(),
        nomorMataPembayaran: item.nomorMataPembayaran?.trim() || String(idx + 1),
        uraianPekerjaan: item.uraianPekerjaan.trim(),
        satuan: item.satuan.trim(),
        volumeKontrak: vol,
        hargaSatuanKontrak: hargaSatuan,
        jumlahHargaKontrak: jumlahHarga,
      };
    });

    const totalNilaiKontrak = Number(
      itemsDenganHarga.reduce((acc, it) => acc + it.jumlahHargaKontrak, 0).toFixed(2),
    );

    if (totalNilaiKontrak <= 0) {
      throw new Error('Total nilai kontrak RAB harus lebih besar dari Rp 0.');
    }

    const itemsFinal = itemsDenganHarga.map((it) => ({
      ...it,
      bobotKontrakPersen: Number(((it.jumlahHargaKontrak / totalNilaiKontrak) * 100).toFixed(4)),
    }));

    const kodeBidang = paket.bidang?.kodeBidang ?? 'SDA';
    const rantaiRab = buatNodeRantaiKuatOultra29({
      scopeKode: `${kodeBidang}-RAB`,
      entitasTipe: 'RAB_KONTRAK_PAKET',
      entityId: `${paket.id}:${input.nomorSpkKontrak}`,
      prevChainHash: paket.chainHash ?? 'GENESIS-OULTRA29',
      payloadRingkas: `SPK:${input.nomorSpkKontrak}|TOTAL:${totalNilaiKontrak}|ITEMS:${itemsFinal.length}`,
    });

    return await this.prisma.$transaction(async (tx) => {
      const txDb = tx as unknown as Record<string, any>;
      const existing = await txDb.rabKontrakPaket.findUnique({
        where: { paketId: paket.id },
      });

      let rabRecord;
      if (existing) {
        await txDb.itemRabPekerjaan.deleteMany({
          where: { rabId: existing.id },
        });
        rabRecord = await txDb.rabKontrakPaket.update({
          where: { id: existing.id },
          data: {
            nomorSpkKontrak: input.nomorSpkKontrak.trim(),
            tanggalSpkKontrak: new Date(input.tanggalSpkKontrak),
            nilaiKontrakRab: totalNilaiKontrak,
            namaPenyediaJasa: input.namaPenyediaJasa ?? null,
            namaPelaksanaTeknis: input.namaPelaksanaTeknis ?? null,
            namaKonsultanPengawas: input.namaKonsultanPengawas ?? null,
            namaSupervisiEngineering: input.namaSupervisiEngineering ?? null,
            statusRab: input.statusRab ?? 'DISAHKAN_PPK',
            prevChainHash: existing.chainHash,
            chainHash: rantaiRab.chainHash,
            items: {
              create: itemsFinal,
            },
          },
          include: {
            items: { orderBy: { urutan: 'asc' } },
          },
        });
      } else {
        rabRecord = await txDb.rabKontrakPaket.create({
          data: {
            paketId: paket.id,
            nomorSpkKontrak: input.nomorSpkKontrak.trim(),
            tanggalSpkKontrak: new Date(input.tanggalSpkKontrak),
            nilaiKontrakRab: totalNilaiKontrak,
            namaPenyediaJasa: input.namaPenyediaJasa ?? null,
            namaPelaksanaTeknis: input.namaPelaksanaTeknis ?? null,
            namaKonsultanPengawas: input.namaKonsultanPengawas ?? null,
            namaSupervisiEngineering: input.namaSupervisiEngineering ?? null,
            statusRab: input.statusRab ?? 'DISAHKAN_PPK',
            dibuatOlehUserId: input.dibuatOlehUserId ?? null,
            publicChainId: rantaiRab.publicChainId,
            prevChainHash: rantaiRab.prevChainHash,
            chainHash: rantaiRab.chainHash,
            items: {
              create: itemsFinal,
            },
          },
          include: {
            items: { orderBy: { urutan: 'asc' } },
          },
        });
      }

      await txDb.paketPekerjaan.update({
        where: { id: paket.id },
        data: { nilaiKontrak: totalNilaiKontrak },
      });

      return rabRecord;
    });
  }

  public async ambilRabDanAkumulasiPaket(paketId: string, sampaiPeriodeKe?: number) {
    const db = this.prisma as unknown as Record<string, any>;
    const paket = await db.paketPekerjaan.findFirst({
      where: {
        ...(isUuidOultra29(paketId) ? { id: paketId } : { OR: [{ kodePaket: paketId }, { sipkakPaketId: paketId }] }),
      },
      include: {
        bidang: true,
        pptkUser: { select: { namaLengkap: true, nip: true } },
        ppkUser: { select: { namaLengkap: true, nip: true } },
      },
    });

    if (!paket) {
      return {
        paket: {
          id: null,
          kodePaket: paketId,
          namaPaket: `Paket Pekerjaan (${paketId})`,
          kodeBidang: 'SDA',
          pptk: null,
          ppk: null,
        },
        rab: null,
        items: [],
      };
    }

    const rab = await db.rabKontrakPaket.findUnique({
      where: { paketId: paket.id },
      include: {
        items: { orderBy: { urutan: 'asc' } },
      },
    });

    if (!rab) {
      return {
        paket: {
          id: paket.id,
          kodePaket: paket.kodePaket,
          namaPaket: paket.namaPaket,
          kodeBidang: paket.bidang?.kodeBidang ?? 'SDA',
          pptk: paket.pptkUser ?? null,
          ppk: paket.ppkUser ?? null,
        },
        rab: null,
        items: [],
      };
    }

    const itemIds = rab.items.map((it: any) => it.id);
    const filterPeriode =
      typeof sampaiPeriodeKe === 'number' && sampaiPeriodeKe > 1
        ? { periodeKe: { lt: sampaiPeriodeKe } }
        : {};

    const riwayatRealisasi = itemIds.length
      ? await db.detailRealisasiItemLaporan.findMany({
          where: {
            itemRabId: { in: itemIds },
            laporan: {
              paketId: paket.id,
              statusVerifikasi: { not: 'PERLU_PERBAIKAN' },
              ...filterPeriode,
            },
          },
          select: {
            itemRabId: true,
            volumePeriodeIni: true,
            bobotPeriodeIniPersen: true,
          },
        })
      : [];

    const akumulasiMap = new Map<string, { volLalu: number; bobotLalu: number }>();
    for (const row of riwayatRealisasi) {
      const prev = akumulasiMap.get(row.itemRabId) ?? { volLalu: 0, bobotLalu: 0 };
      prev.volLalu += Number(row.volumePeriodeIni || 0);
      prev.bobotLalu += Number(row.bobotPeriodeIniPersen || 0);
      akumulasiMap.set(row.itemRabId, prev);
    }

    const itemsTerintegrasi = rab.items.map((it: any) => {
      const akum = akumulasiMap.get(it.id) ?? { volLalu: 0, bobotLalu: 0 };
      const volKontrak = Number(it.volumeKontrak || 0);
      const bobotKontrak = Number(it.bobotKontrakPersen || 0);
      const volLalu = Number(akum.volLalu.toFixed(4));
      const bobotLalu = Number(akum.bobotLalu.toFixed(4));
      return {
        id: it.id,
        urutan: it.urutan,
        kategoriDivisi: it.kategoriDivisi,
        nomorMataPembayaran: it.nomorMataPembayaran,
        uraianPekerjaan: it.uraianPekerjaan,
        satuan: it.satuan,
        volumeKontrak: volKontrak,
        hargaSatuanKontrak: Number(it.hargaSatuanKontrak || 0),
        jumlahHargaKontrak: Number(it.jumlahHargaKontrak || 0),
        bobotKontrakPersen: bobotKontrak,
        volumeMingguLalu: volLalu,
        bobotMingguLaluPersen: bobotLalu,
        sisaVolumeKontrak: Number(Math.max(0, volKontrak - volLalu).toFixed(4)),
      };
    });

    return {
      paket: {
        id: paket.id,
        kodePaket: paket.kodePaket,
        namaPaket: paket.namaPaket,
        kodeBidang: paket.bidang?.kodeBidang ?? 'SDA',
        pptk: paket.pptkUser ?? null,
        ppk: paket.ppkUser ?? null,
      },
      rab: {
        id: rab.id,
        nomorSpkKontrak: rab.nomorSpkKontrak,
        tanggalSpkKontrak: rab.tanggalSpkKontrak,
        nilaiKontrakRab: Number(rab.nilaiKontrakRab || 0),
        namaPenyediaJasa: rab.namaPenyediaJasa,
        namaPelaksanaTeknis: rab.namaPelaksanaTeknis,
        namaKonsultanPengawas: rab.namaKonsultanPengawas,
        namaSupervisiEngineering: rab.namaSupervisiEngineering,
        statusRab: rab.statusRab,
        publicChainId: rab.publicChainId,
      },
      items: itemsTerintegrasi,
    };
  }
}





