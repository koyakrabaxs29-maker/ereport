// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Seeder Akun Penyedia Jasa & Konsultan Pengawas (Email)
// ============================================================================

import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  // Ganti email dan kata sandi di bawah sesuai kebutuhan pengujian lokal Anda
  const emailPenyedia = "penyedia.jasa@karimunkab.go.id";
  const passwordPenyedia = "GantiPasswordPenyedia123!";

  const emailKonsultan = "konsultan.pengawas@karimunkab.go.id";
  const passwordKonsultan = "GantiPasswordKonsultan123!";

  const bidangSda = await prisma.bidangUnit.findFirst({
    where: { kodeBidang: "SDA" },
  });

  const hashPenyedia = await argon2.hash(passwordPenyedia);
  await prisma.penggunaEreport.upsert({
    where: { email: emailPenyedia.toLowerCase() },
    update: {
      namaLengkap: "Penyedia Jasa Pelaksana Pekerjaan (PT/CV)",
      peranKode: "PENYEDIA_JASA",
      bidangId: bidangSda?.id ?? null,
      passwordHash: hashPenyedia,
      isActive: true,
    },
    create: {
      nip: null,
      email: emailPenyedia.toLowerCase(),
      namaLengkap: "Penyedia Jasa Pelaksana Pekerjaan (PT/CV)",
      peranKode: "PENYEDIA_JASA",
      bidangId: bidangSda?.id ?? null,
      passwordHash: hashPenyedia,
      isActive: true,
    },
  });

  const hashKonsultan = await argon2.hash(passwordKonsultan);
  await prisma.penggunaEreport.upsert({
    where: { email: emailKonsultan.toLowerCase() },
    update: {
      namaLengkap: "Konsultan Pengawas Supervisi Pekerjaan",
      peranKode: "KONSULTAN_PENGAWAS",
      bidangId: bidangSda?.id ?? null,
      passwordHash: hashKonsultan,
      isActive: true,
    },
    create: {
      nip: null,
      email: emailKonsultan.toLowerCase(),
      namaLengkap: "Konsultan Pengawas Supervisi Pekerjaan",
      peranKode: "KONSULTAN_PENGAWAS",
      bidangId: bidangSda?.id ?? null,
      passwordHash: hashKonsultan,
      isActive: true,
    },
  });

  console.log("Akun Penyedia Jasa dan Konsultan Pengawas berhasil di-seed:", {
    penyedia: emailPenyedia,
    konsultan: emailKonsultan,
  });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });