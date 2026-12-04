// ============================================================================
// File         : backend/src/modules/sipekak-integration/sipekak-import.controller.ts
// Aplikasi     : e-Report DPUPR Kabupaten Karimun
// Developer ID : Oultra29
// Tujuan       : Controller Fastify impor paket SIPeKaK & penetapan jenjang
// ============================================================================

import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { SipEkakImportServiceOultra29 } from './sipekak-import.service';

const imporPaketSchema = z.object({
  sipekakPaketId: z.string().trim().min(2).max(120),
  kodePaket: z.string().trim().min(2).max(100),
  namaPaket: z.string().trim().min(3).max(255),
  kodeBidang: z.enum(['BM', 'BK', 'CK', 'SDA', 'TR']),
  tahunAnggaran: z.coerce.number().int().min(2020).max(2100),
  nilaiKontrak: z.coerce.number().nonnegative().nullable().optional(),
  lokasiPekerjaan: z.string().trim().max(255).nullable().optional(),
  ppkUserId: z.string().trim().min(1).nullable().optional(),
  pptkUserId: z.string().trim().min(1).nullable().optional(),
  pengawasUserId: z.string().trim().min(1).nullable().optional(),
});

const penetapanJenjangSchema = z.object({
  ppkUserId: z.string().trim().min(1).nullable().optional(),
  pptkUserId: z.string().trim().min(1).nullable().optional(),
  pengawasUserId: z.string().trim().min(1).nullable().optional(),
  catatanPenetapan: z.string().trim().max(500).nullable().optional(),
});

const paketIdParamSchema = z.object({
  paketId: z.string().trim().min(1),
});

export class SipEkakImportControllerOultra29 {
  constructor(private readonly service: SipEkakImportServiceOultra29) {}

  private ambilActorUserId(request: FastifyRequest): string {
    const authUser = (request as FastifyRequest & {
      user?: { sub?: string; id?: string; userId?: string; role?: string };
    }).user;
    return authUser?.sub ?? authUser?.id ?? authUser?.userId ?? 'SYSTEM-OULTRA29';
  }

  private pastikanBolehMenetapkanJenjang(request: FastifyRequest): boolean {
    const authUser = (request as FastifyRequest & {
      user?: { role?: string };
    }).user;
    const role = (authUser?.role ?? '').toUpperCase();
    if (!role) return true; // Jika route belum memakai guard JWT penuh pada fase awal
    return ['PA', 'KPA', 'PPK', 'PPTK', 'ADMIN'].includes(role);
  }

  public imporPaket = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    const parsed = imporPaketSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Payload impor paket SIPeKaK tidak valid.',
        errors: parsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    try {
      const actorUserId = this.ambilActorUserId(request);
      const hasil = await this.service.imporPaketDariSipEkak(
        parsed.data,
        actorUserId,
      );

      return reply.code(201).send({
        success: true,
        message: 'Paket dari SIPeKaK berhasil diimpor ke e-Report.',
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal mengimpor paket dari SIPeKaK.';
      return reply.code(422).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  };

  public tetapkanJenjang = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    if (!this.pastikanBolehMenetapkanJenjang(request)) {
      return reply.code(403).send({
        success: false,
        message: 'Peran Anda tidak memiliki izin menetapkan PPK, PPTK, atau Pengawas.',
        developerId: 'Oultra29',
      });
    }

    const paramParsed = paketIdParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Parameter paketId tidak valid.',
        errors: paramParsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    const bodyParsed = penetapanJenjangSchema.safeParse(request.body);
    if (!bodyParsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Payload penetapan jenjang tidak valid.',
        errors: bodyParsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    try {
      const actorUserId = this.ambilActorUserId(request);
      const hasil = await this.service.tetapkanJenjangPaket({
        paketId: paramParsed.data.paketId,
        ppkUserId: bodyParsed.data.ppkUserId,
        pptkUserId: bodyParsed.data.pptkUserId,
        pengawasUserId: bodyParsed.data.pengawasUserId,
        catatanPenetapan: bodyParsed.data.catatanPenetapan,
        diperbaruiOlehUserId: actorUserId,
      });

      return reply.code(200).send({
        success: true,
        message: 'Penetapan jenjang PPK, PPTK, dan Pengawas Lapangan berhasil disimpan.',
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Gagal menetapkan jenjang penanggung jawab paket.';
      return reply.code(422).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  };
}