import { handleUpdateUserStatusOultra29 } from "./users.helpers";
// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Manajemen Pengguna Terisolasi Per Bidang (Create, Read, Edit, Delete)
// ============================================================================

import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { KodeBidang, PeranPengguna } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  verifyAuth,
  requireRoles,
  buildBidangScopeFilter,
} from '../middlewares/bidangGuard';
import {
  hashPasswordOultra29,
  listUsersQuerySchema,
  updateStatusSchema,
  editUserSchema,
} from './users.helpers';

export async function usersRoutes(app: FastifyInstance) {
  // 1. DAFTAR PENGGUNA PER BIDANG (GET /api/users)
  app.get(
    '/',
    {
      preHandler: [verifyAuth, requireRoles(['PA', 'KPA', 'PPK', 'PPTK'])],
    },
    async (request, reply) => {
      const query = listUsersQuerySchema.parse(request.query);
      const scopeFilter = buildBidangScopeFilter(
        request.user,
        query.bidangId,
        query.kodeBidang as KodeBidang | undefined
      );

      const pengguna = await prisma.penggunaEreport.findMany({
        where: {
          ...scopeFilter,
          ...(query.peranKode ? { peranKode: query.peranKode as PeranPengguna } : {}),
          ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
          ...(query.search
            ? {
                OR: [
                  { namaLengkap: { contains: query.search, mode: 'insensitive' } },
                  { nip: { contains: query.search } },
                ],
              }
            : {}),
        },
        select: {
          id: true,
          nip: true,
          namaLengkap: true,
          peranKode: true,
          isActive: true,
          mfaEnabled: true,
          createdAt: true,
          updatedAt: true,
          bidang: {
            select: {
              id: true,
              kodeBidang: true,
              namaBidang: true,
            },
          },
        },
        orderBy: [{ peranKode: 'asc' }, { namaLengkap: 'asc' }],
      });

      return reply.send({
        developerId: 'Oultra29',
        total: pengguna.length,
        bidangAktif: request.user.kodeBidang ?? 'SEMUA_BIDANG (PA)',
        data: pengguna,
      });
    }
  );

  // 2. DAFTAR PENGAWAS LAPANGAN AKTIF DI BIDANG (GET /api/users/pengawas-tersedia)
  app.get(
    '/pengawas-tersedia',
    {
      preHandler: [verifyAuth, requireRoles(['KPA', 'PPK', 'PPTK'])],
    },
    async (request, reply) => {
      const scopeFilter = buildBidangScopeFilter(request.user);

      const daftarPengawas = await prisma.penggunaEreport.findMany({
        where: {
          ...scopeFilter,
          peranKode: 'PENGAWAS_LAPANGAN',
          isActive: true,
        },
        select: {
          id: true,
          nip: true,
          namaLengkap: true,
          bidang: {
            select: { kodeBidang: true, namaBidang: true },
          },
        },
        orderBy: { namaLengkap: 'asc' },
      });

      return reply.send({
        developerId: 'Oultra29',
        total: daftarPengawas.length,
        data: daftarPengawas,
      });
    }
  );

  // 3. EDIT DATA AKUN PENGGUNA (PATCH /api/users/:id)
  app.patch(
    '/:id',
    {
      preHandler: [verifyAuth, requireRoles(['PA', 'KPA'])],
    },
    async (request, reply) => {
      const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
      const parsed = editUserSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({
          statusCode: 400,
          message: 'Data perubahan akun tidak valid.',
          errors: parsed.error.flatten().fieldErrors,
        });
      }

      const body = parsed.data;
      const actorId = request.user.id ?? request.user.sub;
      const actorPeran = (request.user.peranKode ?? request.user.role) as PeranPengguna;
      const actorBidangId = request.user.bidangId ?? null;

      const targetUser = await prisma.penggunaEreport.findUnique({
        where: { id },
        include: { bidang: true },
      });

      if (!targetUser) {
        return reply.code(404).send({
          statusCode: 404,
          message: 'Akun pengguna tidak ditemukan.',
        });
      }

      if (actorPeran === 'PA') {
        if (targetUser.peranKode !== 'KPA' && targetUser.id !== actorId) {
          return reply.code(403).send({
            statusCode: 403,
            message: 'PA hanya berwenang mengubah akun KPA atau profil PA sendiri.',
          });
        }
      } else {
        if (targetUser.peranKode === 'PA' || targetUser.peranKode === 'KPA') {
          return reply.code(403).send({
            statusCode: 403,
            message: 'KPA tidak berwenang mengubah data akun PA atau sesama KPA.',
          });
        }
        if (!actorBidangId || targetUser.bidangId !== actorBidangId) {
          return reply.code(403).send({
            statusCode: 403,
            message: 'Pelanggaran Isolasi Bidang: Akun ini milik bidang teknis lain.',
          });
        }
      }

      if (body.nip !== targetUser.nip) {
        const nipTerpakai = await prisma.penggunaEreport.findUnique({
          where: { nip: body.nip },
        });
        if (nipTerpakai) {
          return reply.code(409).send({
            statusCode: 409,
            message: `NIP ${body.nip} sudah digunakan oleh akun lain.`,
          });
        }
      }

      let nextBidangId = targetUser.bidangId;
      if (actorPeran === 'PA' && targetUser.peranKode === 'KPA' && body.kodeBidang) {
        const bidangBaru = await prisma.bidangUnit.findUnique({
          where: { kodeBidang: body.kodeBidang as KodeBidang },
        });
        if (bidangBaru) {
          nextBidangId = bidangBaru.id;
        }
      }

      const updateData: Record<string, unknown> = {
        nip: body.nip,
        namaLengkap: body.namaLengkap,
        bidangId: nextBidangId,
      };

      if (typeof body.isActive === 'boolean' && targetUser.id !== actorId) {
        updateData.isActive = body.isActive;
      }

      if (body.passwordBaru && body.passwordBaru.length >= 8) {
        updateData.passwordHash = await hashPasswordOultra29(body.passwordBaru);
      }

      const updated = await prisma.penggunaEreport.update({
        where: { id: targetUser.id },
        data: updateData,
        select: {
          id: true,
          nip: true,
          namaLengkap: true,
          peranKode: true,
          isActive: true,
          bidang: { select: { id: true, kodeBidang: true, namaBidang: true } },
        },
      });

      await prisma.logAuditAkses.create({
        data: {
          userId: actorId,
          peranKode: actorPeran,
          aksi: 'EDIT_DATA_AKUN_PENGGUNA',
          entitasTipe: 'PENGGUNA',
          entitasRefId: updated.id,
          ipAddress: request.ip,
        },
      });

      return reply.send({
        developerId: 'Oultra29',
        message: `Data akun ${updated.namaLengkap} berhasil diperbarui.`,
        data: updated,
      });
    }
  );

  // 4. HAPUS AKUN PENGGUNA (DELETE /api/users/:id)
  app.delete(
    '/:id',
    {
      preHandler: [verifyAuth, requireRoles(['PA', 'KPA', 'PPK'])],
    },
    async (request, reply) => {
      const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
      const actorId = request.user.id ?? request.user.sub;
      const actorPeran = (request.user.peranKode ?? request.user.role) as PeranPengguna;
      const actorBidangId = request.user.bidangId ?? null;

      if (id === actorId) {
        return reply.code(400).send({
          statusCode: 400,
          message: 'Akun yang sedang Anda gunakan untuk login tidak dapat dihapus.',
        });
      }

      const targetUser = await prisma.penggunaEreport.findUnique({
        where: { id },
        include: { bidang: true },
      });

      if (!targetUser) {
        return reply.code(404).send({
          statusCode: 404,
          message: 'Akun pengguna tidak ditemukan.',
        });
      }

      if (actorPeran === 'PA') {
        if (targetUser.peranKode !== 'KPA') {
          return reply.code(403).send({
            statusCode: 403,
            message: 'PA hanya berwenang menghapus akun KPA.',
          });
        }
      } else if (actorPeran === 'PPK') {
        if (targetUser.peranKode !== 'PENGAWAS_LAPANGAN') {
          return reply.code(403).send({
            statusCode: 403,
            message: 'PPK hanya berwenang menghapus akun Pembantu PPTK / Pengawas Lapangan.',
          });
        }
        if (!actorBidangId || targetUser.bidangId !== actorBidangId) {
          return reply.code(403).send({
            statusCode: 403,
            message: 'Pelanggaran Isolasi Bidang: Akun Pembantu PPTK ini milik bidang teknis lain.',
          });
        }
      } else {
        if (targetUser.peranKode === 'PA' || targetUser.peranKode === 'KPA') {
          return reply.code(403).send({
            statusCode: 403,
            message: 'KPA tidak berwenang menghapus akun PA atau sesama KPA.',
          });
        }
        if (!actorBidangId || targetUser.bidangId !== actorBidangId) {
          return reply.code(403).send({
            statusCode: 403,
            message: 'Pelanggaran Isolasi Bidang: Akun ini milik bidang teknis lain.',
          });
        }
      }

      try {
        await prisma.logAuditAkses.deleteMany({
          where: { userId: targetUser.id },
        });
        await prisma.penggunaEreport.delete({
          where: { id: targetUser.id },
        });
      } catch {
        return reply.code(409).send({
          statusCode: 409,
          message: `Akun ${targetUser.namaLengkap} sudah terikat pada riwayat pekerjaan/laporan dan tidak dapat dihapus permanen. Gunakan Nonaktifkan.`,
        });
      }

      await prisma.logAuditAkses.create({
        data: {
          userId: actorId,
          peranKode: actorPeran,
          aksi: 'HAPUS_AKUN_PENGGUNA',
          entitasTipe: 'PENGGUNA',
          entitasRefId: targetUser.id,
          ipAddress: request.ip,
        },
      });

      return reply.send({
        developerId: 'Oultra29',
        message: `Akun ${targetUser.namaLengkap} (${targetUser.peranKode}) berhasil dihapus.`,
      });
    }
  );

  // 5. AKTIFKAN / NONAKTIFKAN AKUN PENGGUNA (PATCH /api/users/:id/status)
  app.patch(
    '/:id/status',
    {
      preHandler: [verifyAuth, requireRoles(['PA', 'KPA', 'PPK'])],
    },
    async (request, reply) => {
      const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
      const body = updateStatusSchema.parse(request.body);
      const result = await handleUpdateUserStatusOultra29(
        id,
        body,
        request.user as any,
        prisma as any,
      );
      return reply.code(result.statusCode).send(result.payload);
    },
  );
}