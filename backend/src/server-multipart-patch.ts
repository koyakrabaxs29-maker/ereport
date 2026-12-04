import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';
import { registerDokumentasiUploadRoutesOultra29 } from './modules/dokumentasi/dokumentasi-upload.routes';
import { DokumentasiUploadServiceOultra29 } from './modules/dokumentasi/dokumentasi-upload.service';

// Developer ID: Oultra29 - Registrasi multipart & rute upload dokumentasi pekerjaan
export async function daftarkanModulDokumentasiOultra29(
  app: FastifyInstance,
  uploadService = new DokumentasiUploadServiceOultra29(),
) {
  await app.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10 MB
      files: 5,
    },
  });

  await registerDokumentasiUploadRoutesOultra29(app, { uploadService });
}