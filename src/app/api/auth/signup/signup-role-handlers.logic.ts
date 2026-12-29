import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { ensureAthletePlayer } from './signup-athlete.logic';
import { issueSignupSession } from './signup-session.logic';
import { redeemCoachInvitation } from '@/services/coach-invitation-redeem.logic';

export async function handleCoachSignup(params: {
  user: { id: string; name: string; sessionVersion: number };
  role: string;
  inviteToken?: string | null;
}): Promise<NextResponse> {
  const { user, role, inviteToken } = params;
  await prisma.membership.create({ data: { userId: user.id, kind: 'TREINADOR', status: 'ACTIVE' } });
  let inviteRedeemed = false;
  let inviteError: string | null = null;
  if (inviteToken) {
    const redeemed = await redeemCoachInvitation(inviteToken, user.id).catch((err) => {
      logger.warn('[SIGNUP POST] Falha ao resgatar convite de treinador:', err);
      return null;
    });
    inviteRedeemed = Boolean(redeemed?.ok);
    if (redeemed && !redeemed.ok) inviteError = redeemed.error;
  }
  const response = NextResponse.json(
    { id: user.id, name: user.name, role, inviteRedeemed, ...(inviteError ? { inviteError } : {}) },
    { status: 201 },
  );
  await issueSignupSession(response, {
    userId: user.id,
    sessionVersion: user.sessionVersion,
    membershipKind: 'TREINADOR',
    contextId: 'PARTICULAR',
    activeArea: 'TREINADOR_AVULSO',
  });
  return response;
}

export async function handleAthleteSignup(params: {
  user: { id: string; name: string; sessionVersion: number };
  role: 'ATLETA' | 'ATLETA_INDEPENDENTE';
  email: string | null;
  resolvedCpf: string | null;
  birthDateRaw?: string | null;
}): Promise<NextResponse> {
  const { user, role, email, resolvedCpf, birthDateRaw } = params;
  const result = await ensureAthletePlayer({
    userId: user.id,
    name: user.name,
    email,
    role,
    cpfRaw: resolvedCpf,
    birthDateRaw,
  });
  const response = NextResponse.json({ id: user.id, name: user.name, role, ...result }, { status: 201 });
  await issueSignupSession(response, {
    userId: user.id,
    sessionVersion: user.sessionVersion,
    contextId: 'ATLETA',
    activeArea: 'ATLETA',
  });
  return response;
}
