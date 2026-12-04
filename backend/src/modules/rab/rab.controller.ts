// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Controller REST API RAB Kontrak/SPK
// ============================================================================

import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { RabKontrakServiceOultra29 } from './rab.service';

const itemRabSchema = z.object({
  urutan: z.coerce.number().int().min(1).optional(),
  kategoriDivisi: z.string().trim().min(2).max(160),
  nomorMataPembayaran: z.string().trim().max(50).optional().nullable(),
  uraianPekerjaan: z.string().trim().min(2).max(1000),
  satuan: z.string().trim().min(1).max(32),
  volumeKontrak: z.coerce.number().positive('Volume kontrak harus lebih dari 0'),
  hargaSatuanKontrak: z.coerce.number().nonnegative('Harga satuan tidak boleh negatif'),
});

const simpanRabSchema = z.object({
  nomorSpkKontrak: z.string().trim().min(3).max(120),
  tanggalSpkKontrak: z.string().trim().min(8),
  namaPenyediaJasa: z.string().trim().max(180).optional().nullable(),
  namaPelaksanaTeknis: z.string().trim().max(150).optional().nullable(),
  namaKonsultanPengawas: z.string().trim().max(180).optional().nullable(),
  namaSupervisiEngineering: z.string().trim().max(150).optional().nullable(),
  statusRab: z.string().trim().max(40).optional(),
  items: z.array(itemRabSchema).min(1, 'Minimal 1 item pekerjaan RAB wajib diisi.'),
});

export class RabKontrakControllerOultra29 {
  constructor(private readonly service: RabKontrakServiceOultra29) {}

  public async getRabPaket(
    request: FastifyRequest<{ Params: { paketId: string }; Querystring: { mingguKe?: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const mingguKe = request.query?.mingguKe ? Number(request.query.mingguKe) : undefined;
      const data = await this.service.ambilRabDanAkumulasiPaket(request.params.paketId, mingguKe);
      return reply.code(200).send({
        success: true,
        data,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memuat RAB paket.';
      return reply.code(404).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  }

  public async postSimpanRabPaket(
    request: FastifyRequest<{ Params: { paketId: string } }>,
    reply: FastifyReply,
  ) {
    const parsed = simpanRabSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Data RAB Kontrak/SPK tidak valid.',
        errors: parsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    const user = (request as FastifyRequest & { user?: { sub: string } }).user;

    try {
      const hasil = await this.service.simpanAtauPerbaruiRabPaket({
        paketId: request.params.paketId,
        ...parsed.data,
        dibuatOlehUserId: user?.sub,
      });

      return reply.code(201).send({
        success: true,
        message: 'RAB Kontrak/SPK berhasil disimpan dan disinkronkan dengan modul laporan.',
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyimpan RAB Kontrak.';
      return reply.code(422).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  }
}
