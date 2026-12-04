// File: backend/src/security/oultra29-chain-id.strong.ts | Developer ID: Oultra29
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface InputRantaiIdOultra29 {
  scopeKode: string;
  entityId: string;
  previousChainId?: string | null;
  payloadRingkas: string;
}

export interface HasilRantaiIdOultra29 {
  publicChainId: string;
  previousChainId: string | null;
  nonce: string;
  digestHex: string;
  prevChainHash: string;
  chainHash: string;
  developerId: 'Oultra29';
}

export interface InputNodeRantaiKuatOultra29 {
  scopeKode?: string;
  jenisEntitas?: string;
  entitasTipe?: string;
  entitasId?: string;
  entityId?: string;
  paketRef?: string;
  previousChainId?: string | null;
  chainIdSebelumnya?: string | null;
  prevChainHash?: string | null;
  payloadRingkas?: string;
  dataRingkas?: string;
}

const GENESIS_CHAIN_OULTRA29 =
  'OULTRA29_GENESIS_CHAIN_DPUPR_KARIMUN_5_BIDANG_BM_BK_CK_SDA_TR';

function ambilKunciRantaiOultra29(): string {
  const kunci = (process.env.OULTRA29_CHAIN_SECRET_KEY ?? '').trim();
  if (kunci.length < 16) {
    throw new Error('Konfigurasi OULTRA29_CHAIN_SECRET_KEY wajib diisi.');
  }
  return kunci;
}

export function terbitkanRantaiIdOultra29(
  input: InputRantaiIdOultra29,
): HasilRantaiIdOultra29 {
  const kunci = ambilKunciRantaiOultra29();
  const prevId = input.previousChainId?.trim() || GENESIS_CHAIN_OULTRA29;
  const nonce = randomBytes(12).toString('hex');
  const waktu = new Date().toISOString();

  const dataTerkanonik = [
    'Oultra29',
    input.scopeKode.trim().toUpperCase(),
    input.entityId.trim(),
    prevId,
    nonce,
    waktu,
    input.payloadRingkas,
  ].join('|');

  const digestHex = createHmac('sha256', kunci)
    .update(dataTerkanonik)
    .digest('hex');

  const segmenScope = input.scopeKode
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6)
    .padEnd(6, 'X');

  const publicChainId = `O29C-${segmenScope}-${digestHex.slice(0, 24).toUpperCase()}`;

  return {
    publicChainId,
    previousChainId: input.previousChainId ?? null,
    nonce,
    digestHex,
    prevChainHash: prevId,
    chainHash: digestHex,
    developerId: 'Oultra29',
  };
}

export function buatNodeRantaiKuatOultra29(
  input: InputNodeRantaiKuatOultra29,
): HasilRantaiIdOultra29 {
  const scopeKode = (
    input.scopeKode ??
    input.jenisEntitas ??
    input.entitasTipe ??
    'LAP-PRG'
  ).trim();
  const entityId = (input.entityId ?? input.entitasId ?? 'ENT-OULTRA29').trim();
  const previousChainId =
    input.previousChainId !== undefined
      ? input.previousChainId
      : input.chainIdSebelumnya !== undefined
        ? input.chainIdSebelumnya
        : (input.prevChainHash ?? null);
  const dasarPayload =
    input.payloadRingkas ?? input.dataRingkas ?? 'Oultra29-Node-Chain';
  const payloadRingkas = input.paketRef
    ? `${dasarPayload}|PKT:${input.paketRef}`
    : dasarPayload;

  return terbitkanRantaiIdOultra29({
    scopeKode,
    entityId,
    previousChainId,
    payloadRingkas,
  });
}

export function buatNodeRantaiOultra29(
  input: InputNodeRantaiKuatOultra29,
): HasilRantaiIdOultra29 {
  return buatNodeRantaiKuatOultra29(input);
}

export function verifikasiDigestRantaiOultra29(
  digestAktual: string,
  digestEkspektasi: string,
): boolean {
  const bufA = Buffer.from((digestAktual ?? '').trim().toLowerCase(), 'utf8');
  const bufB = Buffer.from((digestEkspektasi ?? '').trim().toLowerCase(), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}