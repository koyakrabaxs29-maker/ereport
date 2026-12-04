// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Entry Point Server Fastify
// ============================================================================

import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import multipart from "@fastify/multipart";
import { ZodError } from "zod";
import { prisma } from "./lib/prisma";
import { authRoutes } from "./routes/auth.routes";
import { usersRoutes } from "./routes/users.routes";
import { paketRoutes } from './routes/paket.routes';
import { laporanRoutesOultra29 } from './modules/laporan/laporan.routes';
import { rabRoutesOultra29 } from './modules/rab/rab.routes';
import { registerDokumentasiUploadRoutesOultra29 } from './modules/dokumentasi/dokumentasi-upload.routes';

const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
  },
});

async function bootstrap() {
  try {
    // 1. Registrasi Plugin Keamanan & Utilitas
    await app.register(helmet, {
      contentSecurityPolicy: false,
    });

    await app.register(cors, {
      origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
      ],
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Developer-Id", "x-kode-bidang", "X-Kode-Bidang"],
      credentials: true,
    });

    await app.register(rateLimit, {
      max: 100,
      timeWindow: "1 minute",
    });

    await app.register(multipart, {
      limits: {
        fileSize: 15 * 1024 * 1024, // Maksimal 15 MB untuk dokumentasi lapangan
      },
    });


    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET wajib dikonfigurasi di file .env");
    }

    await app.register(jwt, {
      secret: jwtSecret,
    });

    // 2. Global Error Handler (Validasi Zod & Isolasi Bidang)
    app.setErrorHandler((error, request, reply) => {
      if (error instanceof ZodError) {
        return reply.code(400).send({
          statusCode: 400,
          error: "Validation Error",
          message: "Data masukan tidak valid.",
          details: error.errors.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        });
      }

      if (error.message.startsWith("FORBIDDEN_CROSS_BIDANG")) {
        return reply.code(403).send({
          statusCode: 403,
          error: "Forbidden",
          message:
            "Akses ditolak: Dilarang mengakses atau memanipulasi data bidang lain.",
        });
      }

      request.log.error(error);
      return reply.code(error.statusCode ?? 500).send({
        statusCode: error.statusCode ?? 500,
        error: error.name || "Internal Server Error",
        message: error.message || "Terjadi kesalahan internal pada server.",
      });
    });

    // 3. Health Check Endpoint
    app.get("/api/health", async () => {
      await prisma.$queryRaw`SELECT 1`;
      return {
        status: "OK",
        service: "ereport-karimun-backend",
        developer: "Oultra29",
        timestamp: new Date().toISOString(),
      };
    });

    // 4. Registrasi Modul Routes
    await app.register(authRoutes, { prefix: "/api/auth" });
    await app.register(usersRoutes, { prefix: "/api/users" });
    await app.register(paketRoutes, { prefix: "/api/paket" });
    await app.register(laporanRoutesOultra29);
    await app.register(rabRoutesOultra29);
    await app.register(registerDokumentasiUploadRoutesOultra29);

    // 5. Jalankan Server
    const port = Number(process.env.PORT) || 3001;
    const host = process.env.HOST || "0.0.0.0";

    await app.listen({ port, host });
    app.log.info(
      `Server e-Report DPUPR Karimun berjalan di http://${host}:${port}`,
    );
  } catch (err) {
    app.log.error(err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

// Graceful Shutdown
const shutdown = async () => {
  await app.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

bootstrap();






