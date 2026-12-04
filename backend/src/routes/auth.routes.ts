// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Registrasi & Autentikasi Pengguna per Bidang
// ============================================================================

import { FastifyInstance } from "fastify";
import { z } from "zod";
import argon2 from "argon2";
import { PeranPengguna, KodeBidang } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { verifyAuth, requireRoles } from "../middlewares/bidangGuard";

const registerSchema = z.object({
  nip: z.string().min(8).max(32).regex(/^\d+$/, "NIP harus berupa angka"),
  namaLengkap: z.string().min(3).max(150),
  peranKode: z.enum(["KPA", "PPK", "PPTK", "PEMBANTU_PPTK", "PENGAWAS_LAPANGAN", "KONSULTAN_PENGAWAS", "PENYEDIA_JASA"]),
  kodeBidang: z.enum(["BM", "BK", "CK", "SDA", "TR"]).optional(),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

const loginSchema = z.object({
  email: z.string().trim().optional(),
  nip: z.string().trim().optional(),
  identifier: z.string().trim().optional(),
  peran: z.string().trim().optional(),
  password: z.string().min(1),
});

export async function authRoutes(app: FastifyInstance) {
  /**
   * 1. LOGIN PENGGUNA
   * Penyedia Jasa & Konsultan Pengawas login via Email; PA/KPA/PPK/PPTK/Pembantu PPTK via NIP
   */
  app.post("/login", async (request, reply) => {
    const body = loginSchema.parse(request.body);
    const rawIdent = String(body.email || body.nip || body.identifier || "").trim();
    const isEmail = rawIdent.includes("@");

    if (!rawIdent) {
      return reply.code(400).send({ message: "Email atau NIP wajib diisi." });
    }

    const user = isEmail
      ? await prisma.penggunaEreport.findFirst({
          where: {
            email: rawIdent.toLowerCase(),
            peranKode: { in: ["PENYEDIA_JASA", "KONSULTAN_PENGAWAS"] },
          },
          include: { bidang: true },
        })
      : await prisma.penggunaEreport.findFirst({
          where: {
            nip: rawIdent,
            peranKode: { notIn: ["PENYEDIA_JASA", "KONSULTAN_PENGAWAS"] },
          },
          include: { bidang: true },
        });

    if (!user || !user.isActive) {
      return reply.code(401).send({ message: "NIP atau kata sandi salah." });
    }

    const validPassword = await argon2.verify(user.passwordHash, body.password);
    if (!validPassword) {
      return reply.code(401).send({ message: "NIP atau kata sandi salah." });
    }

    const token = app.jwt.sign({
      sub: user.id,
      id: user.id,
      nip: user.nip,
      role: user.peranKode,
      peranKode: user.peranKode,
      bidangId: user.bidangId,
      bidangKode: user.bidang?.kodeBidang ?? null,
      kodeBidang: user.bidang?.kodeBidang ?? null,
      developerId: "Oultra29",
    });

    await prisma.logAuditAkses.create({
      data: {
        userId: user.id,
        peranKode: user.peranKode,
        aksi: "LOGIN_BERHASIL",
        entitasTipe: "PENGGUNA",
        entitasRefId: user.id,
        ipAddress: request.ip,
      },
    });

    return reply.send({
      token,
      user: {
        id: user.id,
        nip: user.nip,
        namaLengkap: user.namaLengkap,
        peranKode: user.peranKode,
        bidang: user.bidang
          ? {
              id: user.bidang.id,
              kode: user.bidang.kodeBidang,
              nama: user.bidang.namaBidang,
            }
          : null,
      },
    });
  });

  /**
   * 2. REGISTRASI AKUN BARU (TERISOLASI PER BIDANG)
   * - PA dapat mendaftarkan KPA untuk bidang mana pun (wajib menyertakan kodeBidang).
   * - KPA hanya dapat mendaftarkan PPK, PPTK, atau PENGAWAS_LAPANGAN di bidangnya sendiri.
   */
  app.post(
    "/register",
    { preHandler: [verifyAuth, requireRoles(["PA", "KPA"])] },
    async (request, reply) => {
      const payload = registerSchema.parse(request.body);
      const creator = request.user;
      const creatorId = creator.id ?? creator.sub;
      const creatorPeran = (creator.peranKode ?? creator.role) as PeranPengguna;
      const creatorBidangId = creator.bidangId ?? null;
      const creatorKodeBidang = (creator.kodeBidang ??
        creator.bidangKode ??
        null) as KodeBidang | null;

      let targetBidangId: string;
      let targetKodeBidang: KodeBidang;

      // Validasi Hierarki Peran & Bidang
      if (creator.peranKode === "PA") {
        if (payload.peranKode !== "KPA") {
          return reply.code(403).send({
            message:
              "PA hanya mendaftarkan akun KPA. Akun PPK/PPTK/Pengawas didaftarkan oleh KPA masing-masing bidang.",
          });
        }
        if (!payload.kodeBidang) {
          return reply.code(400).send({
            message:
              "Kode bidang (BM, BK, CK, SDA, TR) wajib dipilih saat mendaftarkan KPA.",
          });
        }

        const bidang = await prisma.bidangUnit.findUnique({
          where: { kodeBidang: payload.kodeBidang },
        });
        if (!bidang) {
          return reply.code(404).send({ message: "Bidang tidak ditemukan." });
        }

        targetBidangId = bidang.id;
        targetKodeBidang = bidang.kodeBidang;
      } else {
        // Creator adalah KPA
        if (payload.peranKode === "KPA") {
          return reply.code(403).send({
            message: "KPA tidak memiliki wewenang mendaftarkan akun KPA baru.",
          });
        }

        // Tolak jika KPA mencoba mendaftarkan akun untuk bidang lain
        if (payload.kodeBidang && payload.kodeBidang !== creator.kodeBidang) {
          return reply.code(403).send({
            message: `Pelanggaran Isolasi Bidang: KPA bidang ${creator.kodeBidang} dilarang mendaftarkan akun untuk bidang ${payload.kodeBidang}.`,
          });
        }

        if (!creator.bidangId || !creator.kodeBidang) {
          return reply
            .code(403)
            .send({ message: "Akun KPA tidak terikat pada bidang yang sah." });
        }

        // Kunci bidangId otomatis ke bidang milik KPA yang sedang login
        targetBidangId = creator.bidangId;
        targetKodeBidang = creator.kodeBidang;
      }

      // Cek duplikasi NIP
      const existingNip = await prisma.penggunaEreport.findUnique({
        where: { nip: payload.nip },
      });
      if (existingNip) {
        return reply
          .code(409)
          .send({ message: `NIP ${payload.nip} sudah terdaftar di sistem.` });
      }

      const passwordHash = await argon2.hash(payload.password);

      const newUser = await prisma.penggunaEreport.create({
        data: {
          nip: payload.nip,
          namaLengkap: payload.namaLengkap,
          peranKode: payload.peranKode as PeranPengguna,
          bidangId: targetBidangId,
          passwordHash,
        },
        select: {
          id: true,
          nip: true,
          namaLengkap: true,
          peranKode: true,
          bidang: {
            select: { kodeBidang: true, namaBidang: true },
          },
          createdAt: true,
        },
      });

      await prisma.logAuditAkses.create({
        data: {
          userId: creator.id,
          peranKode: creator.peranKode,
          aksi: `REGISTRASI_AKUN_${payload.peranKode}_${targetKodeBidang}`,
          entitasTipe: "PENGGUNA",
          entitasRefId: newUser.id,
          ipAddress: request.ip,
        },
      });

      return reply.code(201).send({
        message: `Akun ${newUser.peranKode} berhasil didaftarkan pada bidang ${targetKodeBidang}.`,
        data: newUser,
      });
    },
  );
}

