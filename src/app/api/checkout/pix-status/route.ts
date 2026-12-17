import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequestScoped } from '@/lib/auth';
import { checkPixPaymentStatus } from './pix-status.logic';

export async function GET(request: NextRequest) {
  const user = await getUserFromRequestScoped(request);
  if (!user) {
    return NextResponse.json(
      { error: 'UNAUTHORIZED', message: 'Token de acesso requerido.' },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(request.url);
  const subscriptionId = searchParams.get('subscriptionId');

  if (!subscriptionId) {
    return NextResponse.json(
      { error: 'BAD_REQUEST', message: 'Parâmetro subscriptionId é obrigatório.' },
      { status: 400 },
    );
  }

  const result = await checkPixPaymentStatus(subscriptionId, user.id, user.role);
  if (!result) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Assinatura não encontrada.' },
      { status: 404 },
    );
  }
  if (result === 'FORBIDDEN') {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'Você não tem permissão para consultar esta assinatura.' },
      { status: 403 },
    );
  }

  return NextResponse.json({ ok: true, ...result });
}
