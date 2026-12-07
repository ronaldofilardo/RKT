import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { NotFoundError } from '@/lib/errors';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { SessionPathParamsSchema } from '@/schemas/comment';
import { ZodError } from 'zod';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; sessionId: string }> }
) {
  return withAccessHandler(request, 'match:annotate', null, async ({ user }) => {
    try {
      const { id: matchId, sessionId } = SessionPathParamsSchema.parse(await context.params);

      const session = await prisma.matchAnnotationSession.findUnique({
        where: { id: sessionId },
      });

      if (!session || session.matchId !== matchId) {
        throw new NotFoundError('Sessão', sessionId);
      }

      if (session.annotatorUserId !== user.id) {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Apenas o dono da sessão pode renová-la' },
          { status: 403 }
        );
      }

      if (!session.isActive) {
        return NextResponse.json(
          { error: 'SESSION_INACTIVE', message: 'Sessão inativa não pode ser renovada' },
          { status: 409 }
        );
      }

      await prisma.matchAnnotationSession.update({
        where: { id: sessionId },
        data: { updatedAt: new Date() },
      });

      return new NextResponse(null, { status: 204 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: 'INVALID_PARAMS', message: 'Parâmetros de sessão inválidos' },
          { status: 400 }
        );
      }
      return reportApiError(error);
    }
  });
}
