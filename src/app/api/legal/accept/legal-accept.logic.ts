import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { isLegalDocumentKey, type LegalDocumentKey } from '@/core/legal/legal-documents';
import type { TermsKind } from '@/core/legal/terms-catalog';
import { recordTermsAcceptance } from '@/services/terms-acceptance.service';

export const DOCUMENT_TO_TERMS_KIND: Record<LegalDocumentKey, TermsKind> = {
  A1_CLUBE_v1: 'A1_CLUBE',
  B1_TREINADOR_v1: 'B1_TREINADOR',
  B2_ATLETA_v1: 'B2_ATLETA',
  B3_RESPONSAVEL_v1: 'B3_RESPONSAVEL',
  B4_ANOTADOR_v1: 'B4_ANOTADOR',
};

export const AcceptSchema = z.object({
  documentKey: z.string().refine(isLegalDocumentKey, 'Documento jurídico inválido'),
  documentVersion: z.string().min(1).max(20),
  ctId: z.string().min(1).optional(),
});

export async function saveLegalAcceptance(params: {
  userId: string;
  ctId?: string;
  documentKey: LegalDocumentKey;
  documentVersion: string;
  ipHash: string | null;
  userAgent: string | null;
  legalRepName: string | null;
  legalRepCpf: string | null;
}): Promise<{ acceptedAt: Date }> {
  const { userId, ctId, documentKey, documentVersion, ipHash, userAgent, legalRepName, legalRepCpf } = params;
  const record = await prisma.legalAcceptance.upsert({
    where: {
      userId_documentKey_documentVersion: { userId, documentKey, documentVersion },
    },
    update: { ctId: ctId ?? null, ipHash, userAgent, legalRepName, legalRepCpf, acceptedAt: new Date() },
    create: { userId, ctId: ctId ?? null, documentKey, documentVersion, ipHash, userAgent, legalRepName, legalRepCpf },
    select: { acceptedAt: true },
  });

  await recordTermsAcceptance({
    userId,
    kind: DOCUMENT_TO_TERMS_KIND[documentKey],
    version: documentVersion,
    origin: 'REACCEPT',
    ipHash,
    userAgent,
    ctId: ctId ?? null,
  });

  return record;
}
