import { createHash } from 'crypto';
import { prisma } from '@/lib/prisma';

export interface A1LegalRepResult {
  ok: true;
  legalRepName: string | null;
  legalRepCpf: string | null;
}

export interface A1LegalRepError {
  ok: false;
  status: number;
  error: string;
}

/** Gera hash SHA-256 do endereço IP para auditoria sem armazenar IP bruto (LGPD). */
export function hashIpAddress(ip: string | null): string | null {
  if (!ip) return null;
  return createHash('sha256').update(ip).digest('hex');
}

/** Valida que o usuário é GESTOR ativo do CT e obtém o snapshot do representante legal (A.1). */
export async function resolveA1LegalRep(
  userId: string,
  ctId: string | undefined,
): Promise<A1LegalRepResult | A1LegalRepError> {
  if (!ctId) {
    return { ok: false, status: 400, error: 'CT_ID_REQUIRED' };
  }

  const membership = await prisma.membership.findFirst({
    where: { userId, ctId, kind: 'GESTOR', status: 'ACTIVE' },
    select: { id: true },
  });
  if (!membership) {
    return { ok: false, status: 403, error: 'FORBIDDEN_GESTOR_REQUIRED' };
  }

  const ct = await prisma.trainingCenter.findUnique({
    where: { id: ctId },
    select: { legalRepName: true, legalRepCpf: true },
  });
  if (!ct) {
    return { ok: false, status: 404, error: 'CT_NOT_FOUND' };
  }

  return {
    ok: true,
    legalRepName: ct.legalRepName ?? null,
    legalRepCpf: ct.legalRepCpf ?? null,
  };
}
