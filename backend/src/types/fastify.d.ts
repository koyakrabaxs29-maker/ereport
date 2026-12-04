// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Deklarasi Tipe Global Fastify & JWT (Kompatibel Guard)
// ============================================================================

import '@fastify/jwt';
import { PeranPengguna, KodeBidang } from '@prisma/client';

export interface JwtUserPayload {
  // Properti standar oultra29-auth.guard.ts
  sub: string;
  nip?: string | null;
  role: string;
  bidangKode?: string | null;
  tipe?: 'PRE_MFA' | 'ACCESS' | 'REFRESH';
  jti?: string;
  iat?: number;
  exp?: number;
  developerId?: 'Oultra29';
  peranKanoni?: string | null;

  // Properti alias untuk kompatibilitas modul auth.routes & bidangGuard
  id?: string;
  peranKode?: PeranPengguna;
  bidangId?: string | null;
  kodeBidang?: KodeBidang | null;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtUserPayload;
    user: JwtUserPayload;
  }
}