/**
 * File: backend/src/modules/laporan/laporan.query.ts
 * Developer ID: Oultra29 | Modul query & rekap laporan DPUPR Karimun
 */
import { prisma } from "../../lib/prisma";
import {
  adalahUuidValid,
  ekstrakKodeBidangPaket,
  type FilterDaftarLaporanInput,
} from "./laporan.helpers";

export async function queryDaftarPaketPekerjaan(
  kodeBidang?: string,
  prismaClient: Record<string, any> = prisma as unknown as Record<string, any>,
) {
  const db = prismaClient;
  if (!db.paketPekerjaan?.findMany) {
    return [];
  }

  const targetBidang = kodeBidang?.trim().toUpperCase();
  const rows = await db.paketPekerjaan.findMany({
    include: { bidang: true },
    orderBy: { createdAt: 'desc' },
  });

  return rows
    .map((pkt: Record<string, any>) => ({
      id: String(pkt.id),
      kodePaket: String(pkt.kodePaket ?? pkt.kode_paket ?? pkt.id),
      namaPaket: String(
        pkt.namaPaket ?? pkt.nama_paket ?? pkt.uraianPaket ?? '',
      ),
      kodeBidang: ekstrakKodeBidangPaket(pkt),
      sipekakPaketId: pkt.sipekakPaketId ?? pkt.kodePaketSipekak ?? null,
      chainHash: pkt.chainHash ?? null,
    }))
    .filter((item: { kodeBidang: string }) =>
      targetBidang ? item.kodeBidang === targetBidang : true,
    );
}

export async function queryDaftarLaporan(
  filter: FilterDaftarLaporanInput = {},
  prismaClient: Record<string, any> = prisma as unknown as Record<string, any>,
  cariPaketFn?: (db: Record<string, any>, ref: string) => Promise<any>,
) {
  const db = prismaClient;
  if (!db.laporanProgress?.findMany) {
    return [];
  }

  const targetBidang = filter.kodeBidang?.trim().toUpperCase();
  const where: Record<string, unknown> = {};
  if (filter.statusVerifikasi) {
    where.statusVerifikasi = filter.statusVerifikasi;
  }

  if (filter.paketId && filter.paketId.trim()) {
    const paketRef = filter.paketId.trim();
    if (adalahUuidValid(paketRef)) {
      where.paketId = paketRef;
    } else {
      const paket = cariPaketFn ? await cariPaketFn(db, paketRef) : null;
      if (!paket) return [];
      where.paketId = String(paket.id);
    }
  }

  if (targetBidang && targetBidang !== 'SEMUA') {
    where.paket = {
      is: {
        bidang: {
          is: {
            kodeBidang: targetBidang,
          },
        },
      },
    };
  }

  const rows = await db.laporanProgress.findMany({
    where,
    include: {
      ...(db.dokumentasiPekerjaan ? { dokumentasi: true } : {}),
      paket: {
        include: { bidang: true },
      },
    },
    orderBy: { tanggalLaporan: 'desc' },
  });

  return rows
    .map((lap: Record<string, any>) => ({
      ...lap,
      kodeBidang: ekstrakKodeBidangPaket(lap.paket),
      dokumentasi: Array.isArray(lap.dokumentasi) ? lap.dokumentasi : [],
    }))
    .filter((item: { kodeBidang: string }) =>
      targetBidang && targetBidang !== 'SEMUA'
        ? item.kodeBidang === targetBidang
        : true,
    );
}

export async function queryDaftarLaporanPerPaket(
  paketId: string,
  prismaClient: Record<string, any> = prisma as unknown as Record<string, any>,
  cariPaketFn?: (db: Record<string, any>, ref: string) => Promise<any>,
) {
  return queryDaftarLaporan({ paketId }, prismaClient, cariPaketFn);
}