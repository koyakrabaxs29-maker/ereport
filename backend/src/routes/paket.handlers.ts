/**
 * File: backend/src/routes/paket.handlers.ts
 * Developer ID: Oultra29 | Handler pembuatan paket manual & rantai hash DPUPR Karimun
 */
import type { FastifyReply, FastifyRequest } from "fastify";
import { StatusPaket } from "@prisma/client";
import { prisma } from "../lib/prisma";
import {
  DEVELOPER_ID_PAKET,
  createPaketManualSchema,
  generateSha256,
} from "./paket.helpers";

export async function handleCreatePaketManual(request: FastifyRequest, reply: FastifyReply) {
  const user = request.user;
  const kpaUserId = user.id ?? user.sub;
  const bidangId = user.bidangId;

  if (!bidangId) {
    return reply.status(403).send({
      success: false,
      message: 'Akun KPA tidak terikat pada bidang teknis manapun.',
    });
  }

  const parsed = createPaketManualSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.status(400).send({
      success: false,
      message: 'Data input pekerjaan manual tidak valid.',
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const {
    kodePaket,
    namaPaket,
    lokasiPekerjaan,
    tahunAnggaran,
    triwulanTarget,
    nilaiKontrak,
    ppkUserId,
    pptkUserId,
  } = parsed.data;

  const duplikat = await prisma.paketPekerjaan.findUnique({
    where: { kodePaket },
  });
  if (duplikat) {
    return reply.status(409).send({
      success: false,
      message: `Kode pekerjaan '${kodePaket}' sudah terdaftar.`,
    });
  }

  const targetPpk = await prisma.penggunaEreport.findUnique({
    where: { id: ppkUserId },
  });
  if (
    !targetPpk ||
    !targetPpk.isActive ||
    targetPpk.bidangId !== bidangId ||
    targetPpk.peranKode !== 'PPK'
  ) {
    return reply.status(400).send({
      success: false,
      message: 'PPK yang dipilih tidak valid, nonaktif, atau berasal dari bidang lain.',
    });
  }

  const targetPptk = await prisma.penggunaEreport.findUnique({
    where: { id: pptkUserId },
  });
  if (
    !targetPptk ||
    !targetPptk.isActive ||
    targetPptk.bidangId !== bidangId ||
    targetPptk.peranKode !== 'PPTK'
  ) {
    return reply.status(400).send({
      success: false,
      message: 'PPTK yang dipilih tidak valid, nonaktif, atau berasal dari bidang lain.',
    });
  }

  const manualRefId = `MANUAL-${user.kodeBidang ?? 'DPUPR'}-${kodePaket}`;
  const genesisHash = generateSha256(`GENESIS|${bidangId}|${kodePaket}`);
  const chainHash = generateSha256(
    `${genesisHash}|${namaPaket}|PPK:${ppkUserId}|PPTK:${pptkUserId}`,
  );
  const publicChainId = `OULTRA29-${user.kodeBidang ?? 'PKT'}-${chainHash.slice(0, 12).toUpperCase()}`;

  const paketBaru = await prisma.paketPekerjaan.create({
    data: {
      sipkakPaketId: manualRefId,
      kodePaket,
      namaPaket,
      lokasiPekerjaan: lokasiPekerjaan ?? null,
      nilaiKontrak,
      tahunAnggaran,
      triwulanTarget: triwulanTarget ?? null,
      bidangId,
      kpaUserId,
      ppkUserId: targetPpk.id,
      pptkUserId: targetPptk.id,
      statusPaket: StatusPaket.DITUGASKAN_PPTK,
      publicChainId,
      prevChainHash: genesisHash,
      chainHash,
    },
    include: {
      bidang: true,
      ppkUser: { select: { id: true, nip: true, namaLengkap: true } },
      pptkUser: { select: { id: true, nip: true, namaLengkap: true } },
    },
  });

  return reply.status(201).send({
    success: true,
    developerId: DEVELOPER_ID_PAKET,
    message: `Pekerjaan "${paketBaru.namaPaket}" berhasil didaftarkan KPA dan ditugaskan ke PPK & PPTK.`,
    data: {
      ...paketBaru,
      ppk: paketBaru.ppkUser,
      pptk: paketBaru.pptkUser,
    },
  });
}
