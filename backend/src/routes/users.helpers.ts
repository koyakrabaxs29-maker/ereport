// File: backend/src/routes/users.helpers.ts
// Developer ID: Oultra29 | Skema & Helper Rute Pengguna
import argon2 from 'argon2';
import { z } from 'zod';

export async function hashPasswordOultra29(plainPassword: string): Promise<string> {
  return argon2.hash(plainPassword);
}

export const listUsersQuerySchema = z.object({
  peranKode: z.enum(['PA', 'KPA', 'PPK', 'PPTK', 'PENGAWAS_LAPANGAN']).optional(),
  kodeBidang: z.enum(['BM', 'BK', 'CK', 'SDA', 'TR']).optional(),
  bidangId: z.string().uuid().optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export const updateStatusSchema = z.object({
  isActive: z.boolean(),
  alasan: z.string().trim().min(3).max(255).optional(),
});

export const editUserSchema = z.object({
  nip: z
    .string()
    .transform((v) => v.replace(/\s+/g, ''))
    .pipe(
      z
        .string()
        .min(8, 'NIP minimal 8 karakter')
        .max(32, 'NIP maksimal 32 karakter')
        .regex(/^\d+$/, 'NIP hanya boleh berisi angka'),
    ),
  namaLengkap: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter').max(150),
  kodeBidang: z.enum(['BM', 'BK', 'CK', 'SDA', 'TR']).optional(),
  isActive: z.boolean().optional(),
  passwordBaru: z
    .string()
    .min(8, 'Kata sandi baru minimal 8 karakter')
    .optional()
    .or(z.literal('')),
});

// Developer ID: Oultra29 | Handler aktivasi/nonaktif akun pengguna dengan isolasi peran & bidang
export async function handleUpdateUserStatusOultra29(
  id: string,
  body: { isActive: boolean },
  user: {
    id?: string;
    sub?: string;
    peranKode?: string;
    role?: string;
    bidangId?: string | null;
    kodeBidang?: string | null;
  },
  prismaClient: {
    penggunaEreport: {
      findUnique: (args: any) => Promise<any>;
      update: (args: any) => Promise<any>;
    };
  },
) {
  const actorId = user.id ?? user.sub;
  const actorPeran = (user.peranKode ?? user.role) as string;
  const actorBidangId = user.bidangId ?? null;

  if (id === actorId) {
    return {
      statusCode: 400,
      payload: {
        statusCode: 400,
        message: "Anda tidak dapat menonaktifkan akun Anda sendiri.",
      },
    };
  }

  const targetUser = await prismaClient.penggunaEreport.findUnique({
    where: { id },
    include: { bidang: true },
  });

  if (!targetUser) {
    return {
      statusCode: 404,
      payload: {
        statusCode: 404,
        message: "Akun pengguna tidak ditemukan.",
      },
    };
  }

  if (actorPeran === "PA") {
    if (targetUser.peranKode !== "KPA") {
      return {
        statusCode: 403,
        payload: {
          statusCode: 403,
          message: "PA hanya berwenang mengaktifkan/menonaktifkan akun KPA.",
        },
      };
    }
  } else if (actorPeran === "PPK") {
    if (targetUser.peranKode !== "PENGAWAS_LAPANGAN") {
      return {
        statusCode: 403,
        payload: {
          statusCode: 403,
          message: "PPK hanya berwenang mengubah status aktif akun Pembantu PPTK / Pengawas Lapangan.",
        },
      };
    }
    if (!actorBidangId || targetUser.bidangId !== actorBidangId) {
      return {
        statusCode: 403,
        payload: {
          statusCode: 403,
          message: "Pelanggaran Isolasi Bidang: Akun ini milik bidang teknis lain.",
        },
      };
    }
  } else {
    if (targetUser.peranKode === "PA" || targetUser.peranKode === "KPA") {
      return {
        statusCode: 403,
        payload: {
          statusCode: 403,
          message: "KPA tidak berwenang mengubah status akun PA atau sesama KPA.",
        },
      };
    }

    if (!actorBidangId || targetUser.bidangId !== actorBidangId) {
      return {
        statusCode: 403,
        payload: {
          statusCode: 403,
          message: `Pelanggaran Isolasi Bidang: KPA ${user.kodeBidang ?? "LAIN"} dilarang mengubah akun bidang ${targetUser.bidang?.kodeBidang ?? "LAIN"}.`,
        },
      };
    }
  }

  const updated = await prismaClient.penggunaEreport.update({
    where: { id: targetUser.id },
    data: { isActive: body.isActive },
    select: {
      id: true,
      nip: true,
      namaLengkap: true,
      peranKode: true,
      isActive: true,
      bidang: { select: { kodeBidang: true, namaBidang: true } },
    },
  });

  return {
    statusCode: 200,
    payload: {
      developerId: "Oultra29",
      message: `Akun ${updated.namaLengkap} (${updated.peranKode}) berhasil ${
        body.isActive ? "diaktifkan" : "dinonaktifkan"
      }.`,
      data: updated,
    },
  };
}
