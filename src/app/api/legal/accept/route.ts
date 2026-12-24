import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequestScoped } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { LEGAL_DOCUMENTS, isLegalDocumentKey } from '@/core/legal/legal-documents';
import { resolveA1LegalRep } from '@/core/legal/legal-acceptance.logic';
import { AcceptSchema, saveLegalAcceptance } from './legal-accept.logic';

export const dynamic = 'force-dynamic';

/** Verifica se o usuário autenticado já aceitou a versão vigente do instrumento jurídico. */
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequestScoped(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const documentKey = request.nextUrl.searchParams.get('documentKey') ?? '';
    if (!isLegalDocumentKey(documentKey)) {
      return NextResponse.json({ error: 'INVALID_DOCUMENT_KEY' }, { status: 400 });
    }

    const ctId = request.nextUrl.searchParams.get('ctId') || undefined;
    const currentVersion = LEGAL_DOCUMENTS[documentKey].version;
    const record = await prisma.legalAcceptance.findFirst({
      where: {
        userId: user.id,
        documentKey,
        documentVersion: currentVersion,
        ...(documentKey === 'A1_CLUBE_v1' && ctId ? { ctId } : {}),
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

/** Registra o aceite da versão vigente em `legal_acceptances` e trilha append-only (`terms_acceptances` + `audit_logs`). */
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

    const ipHash = hashIp(extractClientIp(request));
    const userAgent = request.headers.get('user-agent') ?? null;

    const record = await saveLegalAcceptance({
      userId: user.id, ctId, documentKey, documentVersion, ipHash, userAgent, legalRepName, legalRepCpf,
    });

    return NextResponse.json({ accepted: true, acceptedAt: record.acceptedAt.toISOString() });
  } catch (error) {
    logger.error('[LEGAL ACCEPT POST]', error);
    return reportApiError(error);
  }
}
