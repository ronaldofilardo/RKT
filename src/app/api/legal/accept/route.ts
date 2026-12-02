import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getUserFromRequestScoped } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { isLegalDocumentKey } from '@/core/legal/legal-documents';

export const dynamic = 'force-dynamic';

const AcceptSchema = z.object({
  documentKey: z.string().refine(isLegalDocumentKey, 'Documento jurídico inválido'),
  documentVersion: z.string().min(1).max(20),
  ctId: z.string().min(1).optional(),
});

/** Verifica se o usuário autenticado já aceitou o instrumento jurídico informado. */
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequestScoped(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const documentKey = request.nextUrl.searchParams.get('documentKey') ?? '';
    if (!isLegalDocumentKey(documentKey)) {
      return NextResponse.json({ error: 'INVALID_DOCUMENT_KEY' }, { status: 400 });
    }

    const record = await prisma.legalAcceptance.findUnique({
      where: { userId_documentKey: { userId: user.id, documentKey } },
      select: { acceptedAt: true, documentVersion: true },
    });

    return NextResponse.json({
      accepted: Boolean(record),
      acceptedAt: record?.acceptedAt.toISOString() ?? null,
      documentVersion: record?.documentVersion ?? null,
    });
  } catch (error) {
    logger.error('[LEGAL ACCEPT GET]', error);
    return reportApiError(error);
  }
}

/** Registra o aceite do instrumento jurídico com timestamp, IP e user-agent. */
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequestScoped(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const body = await request.json();
    const parsed = AcceptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_PAYLOAD', details: parsed.error.flatten() }, { status: 400 });
    }

    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      ?? request.headers.get('x-real-ip')
      ?? null;
    const userAgent = request.headers.get('user-agent') ?? null;

    const record = await prisma.legalAcceptance.upsert({
      where: { userId_documentKey: { userId: user.id, documentKey: parsed.data.documentKey } },
      update: {
        documentVersion: parsed.data.documentVersion,
        ctId: parsed.data.ctId ?? null,
        ipAddress,
        userAgent,
        acceptedAt: new Date(),
      },
      create: {
        userId: user.id,
        ctId: parsed.data.ctId ?? null,
        documentKey: parsed.data.documentKey,
        documentVersion: parsed.data.documentVersion,
        ipAddress,
        userAgent,
      },
      select: { acceptedAt: true },
    });

    return NextResponse.json({ accepted: true, acceptedAt: record.acceptedAt.toISOString() });
  } catch (error) {
    logger.error('[LEGAL ACCEPT POST]', error);
    return reportApiError(error);
  }
}
