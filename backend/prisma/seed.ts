// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Seeder Master Bidang & Akun PA Awal
// ============================================================================

import { PrismaClient, KodeBidang } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const daftarBidang: { kodeBidang: KodeBidang; namaBidang: string }[] = [
    { kodeBidang: 'BM', namaBidang: 'Bidang Bina Marga' },
    { kodeBidang: 'BK', namaBidang: 'Bidang Bina Konstruksi' },
    { kodeBidang: 'CK', namaBidang: 'Bidang Cipta Karya' },
    { kodeBidang: 'SDA', namaBidang: 'Bidang Sumber Daya Air' },
    { kodeBidang: 'TR', namaBidang: 'Bidang Tata Ruang' },
  ];

  for (const bidang of daftarBidang) {
    await prisma.bidangUnit.upsert({
      where: { kodeBidang: bidang.kodeBidang },
      update: { namaBidang: bidang.namaBidang },
      create: {
        kodeBidang: bidang.kodeBidang,
        namaBidang: bidang.namaBidang,
        isActive: true,
      },
    });
  }

  // Buat akun Pengguna Anggaran (PA) default untuk administrasi pendaftaran KPA
  const passwordHash = await argon2.hash('AdminDpupr2026!');

  await prisma.penggunaEreport.upsert({
    where: { nip: '197501012000011001' },
    update: {},
    create: {
      nip: '197501012000011001',
      namaLengkap: 'Kepala Dinas PUPR Kabupaten Karimun (PA)',
      peranKode: 'PA',
      bidangId: null,
      passwordHash,
      isActive: true,
    },
  });

  console.log('Seeding master 5 bidang dan akun PA berhasil.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });