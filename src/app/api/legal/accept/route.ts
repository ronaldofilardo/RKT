import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getUserFromRequestScoped } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { LEGAL_DOCUMENTS, isLegalDocumentKey } from '@/core/legal/legal-documents';
import { hashIpAddress, resolveA1LegalRep } from '@/core/legal/legal-acceptance.logic';

export const dynamic = 'force-dynamic';

const AcceptSchema = z.object({
  documentKey: z.string().refine(isLegalDocumentKey, 'Documento jurídico inválido'),
  documentVersion: z.string().min(1).max(20),
  ctId: z.string().min(1).optional(),
});

/** Verifica se o usuário autenticado já aceitou a versão vigente do instrumento jurídico. */
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequestScoped(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const documentKey = request.nextUrl.searchParams.get('documentKey') ?? '';
    if (!isLegalDocumentKey(documentKey)) {
      return NextResponse.json({ error: 'INVALID_DOCUMENT_KEY' }, { status: 400 });
    }

    const currentVersion = LEGAL_DOCUMENTS[documentKey].version;
    const record = await prisma.legalAcceptance.findFirst({
      where: {
        userId: user.id,
        documentKey,
        documentVersion: currentVersion,
      },
      orderBy: { acceptedAt: 'desc' },
      select: { acceptedAt: true, documentVersion: true },
    });

    return NextResponse.json({
      accepted: Boolean(record),
      acceptedAt: record?.acceptedAt.toISOString() ?? null,
      documentVersion: record?.documentVersion ?? null,
      currentVersion,
    });
  } catch (error) {
    logger.error('[LEGAL ACCEPT GET]', error);
    return reportApiError(error);
  }
}

/** Registra o aceite da versão vigente com timestamp, hash de IP, user-agent e snapshot A.1. */
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequestScoped(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const parsed = AcceptSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_PAYLOAD', details: parsed.error.flatten() }, { status: 400 });
    }

    const { documentKey, documentVersion, ctId } = parsed.data;
    if (documentVersion !== LEGAL_DOCUMENTS[documentKey].version) {
      return NextResponse.json({ error: 'VERSION_MISMATCH' }, { status: 400 });
    }

    let legalRepName: string | null = null;
    let legalRepCpf: string | null = null;
    if (documentKey === 'A1_CLUBE_v1') {
      const rep = await resolveA1LegalRep(user.id, ctId);
      if (!rep.ok) return NextResponse.json({ error: rep.error }, { status: rep.status });
      legalRepName = rep.legalRepName;
      legalRepCpf = rep.legalRepCpf;
    }

    const rawIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      ?? request.headers.get('x-real-ip')
      ?? null;
    const ipHash = hashIpAddress(rawIp);
    const userAgent = request.headers.get('user-agent') ?? null;

    const record = await prisma.legalAcceptance.upsert({
      where: {
        userId_documentKey_documentVersion: { userId: user.id, documentKey, documentVersion },
      },
      update: { ctId: ctId ?? null, ipHash, userAgent, legalRepName, legalRepCpf, acceptedAt: new Date() },
      create: { userId: user.id, ctId: ctId ?? null, documentKey, documentVersion, ipHash, userAgent, legalRepName, legalRepCpf },
      select: { acceptedAt: true },
    });

    return NextResponse.json({ accepted: true, acceptedAt: record.acceptedAt.toISOString() });
  } catch (error) {
    logger.error('[LEGAL ACCEPT POST]', error);
    return reportApiError(error);
  }
}
