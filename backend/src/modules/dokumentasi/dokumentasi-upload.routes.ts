import { createReadStream } from 'node:fs';
import { access } from 'node:fs/promises';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import {
  DokumentasiUploadServiceOultra29,
  type KodeBidangUploadOultra29,
  type MetadataUploadDokumentasiOultra29,
} from './dokumentasi-upload.service';

interface MultipartFieldLike {
  type?: string;
  fieldname?: string;
  value?: unknown;
  filename?: string;
  mimetype?: string;
  toBuffer?: () => Promise<Buffer>;
}

function parseBidangAman(val: unknown): KodeBidangUploadOultra29 | undefined {
  if (typeof val !== 'string') return undefined;
  const upper = val.trim().toUpperCase();
  if (upper === 'BM' || upper === 'BK' || upper === 'CK' || upper === 'SDA' || upper === 'TR') {
    return upper;
  }
  return undefined;
}

function parseAngkaOpsional(val: unknown): number | undefined {
  if (val === undefined || val === null || String(val).trim() === '') return undefined;
  const num = Number(val);
  return Number.isFinite(num) ? num : undefined;
}

function parseStringOpsional(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export async function registerDokumentasiUploadRoutesOultra29(
  fastify: FastifyInstance,
  options?: { uploadService?: DokumentasiUploadServiceOultra29 },
) {
  const uploadService = options?.uploadService ?? new DokumentasiUploadServiceOultra29();
  fastify.post(
    '/api/v1/dokumentasi/upload',
    async (request: FastifyRequest, reply) => {
      try {
        const reqAny = request as unknown as {
          parts?: () => AsyncIterableIterator<MultipartFieldLike>;
          file?: () => Promise<MultipartFieldLike | undefined>;
          user?: { sub?: string; id?: string };
        };

        if (typeof reqAny.parts !== 'function') {
          return reply.code(500).send({
            success: false,
            message:
              'Plugin @fastify/multipart belum terdaftar pada instance Fastify (Oultra29).',
            developerId: 'Oultra29',
          });
        }

        let fileBuffer: Buffer | null = null;
        let filenameAsli = 'dokumentasi-lapangan.jpg';
        let mimeType = 'image/jpeg';

        const fields: Record<string, string> = {};

        for await (const part of reqAny.parts()) {
          if (part.type === 'file') {
            if (!fileBuffer && typeof part.toBuffer === 'function') {
              fileBuffer = await part.toBuffer();
              filenameAsli = part.filename ?? filenameAsli;
              mimeType = part.mimetype ?? mimeType;
            }
          } else if (part.fieldname) {
            fields[part.fieldname] =
              part.value !== undefined && part.value !== null
                ? String(part.value)
                : '';
          }
        }

        if (!fileBuffer) {
          return reply.code(400).send({
            success: false,
            message: 'Field file gambar wajib disertakan pada permintaan multipart.',
            developerId: 'Oultra29',
          });
        }

        const tahapRaw = parseStringOpsional(fields.tahapProgres)?.toUpperCase();
        const tahapValid: MetadataUploadDokumentasiOultra29['tahapProgres'] =
          tahapRaw === '0%' ||
          tahapRaw === '25%' ||
          tahapRaw === '50%' ||
          tahapRaw === '75%' ||
          tahapRaw === '100%' ||
          tahapRaw === 'PROGRES'
            ? tahapRaw
            : 'PROGRES';

        const uploaderUserId =
          reqAny.user?.sub ?? reqAny.user?.id ?? parseStringOpsional(fields.pelaporUserId);

        const hasil = await uploadService.simpanFotoDanRantai({
          buffer: fileBuffer,
          filenameAsli,
          mimeType,
          meta: {
            kodeBidang: parseBidangAman(fields.kodeBidang),
            paketId: parseStringOpsional(fields.paketId),
            nomorLaporan: parseStringOpsional(fields.nomorLaporan),
            judulFoto: parseStringOpsional(fields.judulFoto),
            tahapProgres: tahapValid,
            persentaseSaatFoto: parseAngkaOpsional(fields.persentaseSaatFoto),
            latitude: parseAngkaOpsional(fields.latitude) ?? null,
            longitude: parseAngkaOpsional(fields.longitude) ?? null,
            lokasiDeskripsi: parseStringOpsional(fields.lokasiDeskripsi),
            keteranganTeknis: parseStringOpsional(fields.keteranganTeknis),
            prevChainHash: parseStringOpsional(fields.prevChainHash),
            uploaderUserId,
          },
        });

        return reply.code(201).send({
          success: true,
          message:
            'Foto dokumentasi pekerjaan berhasil disimpan, di-hash SHA-256, dan dirantai ke Oultra29ChainId.',
          data: hasil,
          developerId: 'Oultra29',
        });
      } catch (err) {
        return reply.code(400).send({
          success: false,
          message:
            err instanceof Error
              ? err.message
              : 'Gagal mengunggah foto dokumentasi pekerjaan.',
          developerId: 'Oultra29',
        });
      }
    },
  );

  fastify.get(
    '/api/v1/dokumentasi/file/*',
    async (
      request: FastifyRequest<{ Params: { '*': string } }>,
      reply,
    ) => {
      const wildcard = request.params['*'] ?? '';
      const pathAman = uploadService.selesaikanPathBerkasAman(wildcard);
      if (!pathAman) {
        return reply.code(400).send({
          success: false,
          message: 'Path berkas dokumentasi tidak valid.',
          developerId: 'Oultra29',
        });
      }

      try {
        await access(pathAman);
        const lower = pathAman.toLowerCase();
        const contentType = lower.endsWith('.png')
          ? 'image/png'
          : lower.endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg';

        reply.type(contentType);
        return reply.send(createReadStream(pathAman));
      } catch {
        return reply.code(404).send({
          success: false,
          message: 'Berkas dokumentasi tidak ditemukan.',
          developerId: 'Oultra29',
        });
      }
    },
  );
}
