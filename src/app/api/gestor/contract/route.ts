import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../_logic';
import { buildContractHtml, type ClubAddress } from './contract-template';

export const dynamic = 'force-dynamic';

/** Gera e retorna o contrato padrão do clube em HTML para impressão/PDF via navegador. */
export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const [ct, acceptance] = await Promise.all([
        prisma.trainingCenter.findUnique({
          where: { id: ctId },
          select: {
            name: true,
            legalName: true,
            cnpj: true,
            email: true,
            phone: true,
            address: true,
          },
        }),
        prisma.legalAcceptance.findFirst({
          where: { ctId, documentKey: 'A1_CLUBE_v1' },
          orderBy: { acceptedAt: 'desc' },
          select: {
            acceptedAt: true,
            documentVersion: true,
            legalRepName: true,
            legalRepCpf: true,
            user: { select: { name: true, email: true, cpf: true } },
          },
        }),
      ]);

      if (!ct) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

      const html = buildContractHtml(
        { ...ct, address: (ct.address as ClubAddress | null) ?? null },
        acceptance
          ? {
              acceptedAt: acceptance.acceptedAt,
              documentVersion: acceptance.documentVersion,
              legalRepName: acceptance.legalRepName,
              legalRepCpf: acceptance.legalRepCpf,
              userName: acceptance.user.name,
              userEmail: acceptance.user.email,
              userCpf: acceptance.user.cpf,
            }
          : null,
      );

      return new NextResponse(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    } catch (error) {
      logger.error('[GESTOR CONTRACT GET]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
