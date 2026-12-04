import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { AuthServiceOultra29 } from './auth.service';

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'NIP atau Email wajib diisi').max(150),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter').max(128),
});

const verifyMfaSchema = z.object({
  preMfaToken: z.string().trim().min(20),
  totpCode: z.string().trim().regex(/^\d{6}$/, 'Kode TOTP harus 6 digit angka'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().trim().min(20),
});

export class AuthControllerOultra29 {
  constructor(private readonly service: AuthServiceOultra29) {}

  public login = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Input login tidak valid.',
        errors: parsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    try {
      const hasil = await this.service.loginArgon2id(
        parsed.data.identifier,
        parsed.data.password,
      );

      return reply.code(200).send({
        success: true,
        message: hasil.mfaRequired
          ? 'Kredensial valid. Masukkan kode verifikasi MFA/2FA TOTP.'
          : 'Login e-Report DPUPR Kabupaten Karimun berhasil.',
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Autentikasi gagal.';
      return reply.code(401).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  };

  public verifyMfa = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    const parsed = verifyMfaSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Format token pra-MFA atau kode 6 digit TOTP tidak valid.',
        errors: parsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    try {
      const hasil = await this.service.verifikasiMfaTotp(
        parsed.data.preMfaToken,
        parsed.data.totpCode,
      );

      return reply.code(200).send({
        success: true,
        message: 'Verifikasi MFA/2FA berhasil. Sesi akses diterbitkan.',
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Verifikasi MFA/2FA gagal.';
      return reply.code(401).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  };

  public refresh = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<FastifyReply> => {
    const parsed = refreshTokenSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        success: false,
        message: 'Refresh token wajib disertakan.',
        errors: parsed.error.flatten(),
        developerId: 'Oultra29',
      });
    }

    try {
      const hasil = await this.service.perbaruiAccessToken(
        parsed.data.refreshToken,
      );

      return reply.code(200).send({
        success: true,
        message: 'Access token dan refresh token berhasil diperbarui.',
        data: hasil,
        developerId: 'Oultra29',
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal memperbarui sesi token.';
      return reply.code(401).send({
        success: false,
        message,
        developerId: 'Oultra29',
      });
    }
  };
}