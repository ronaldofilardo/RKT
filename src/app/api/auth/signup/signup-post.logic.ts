import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { cleanCpf, isValidCpf } from '@/core/athlete/cpf';
import { recordTermsAcceptance } from '@/services/terms-acceptance.service';
import { ensureAthletePlayer } from './signup-athlete.logic';
import { registerGuardianSignup } from './signup-guardian.logic';
import { issueSignupSession } from './signup-session.logic';
import { validateAthleteSignupAge } from './signup-athlete-validation.logic';
import { redeemCoachInvitation } from '@/services/coach-invitation-redeem.logic';
import type { GuardianProfileInput } from '@/schemas/guardian';

export type SignupInput = {
  name: string;
  identifier: string;
  password: string;
  role: string;
  cpf?: string | null;
  email?: string | null;
  birthDate?: string | null;
  origem?: string | null;
  inviteToken?: string | null;
  guardianProfile?: GuardianProfileInput | null;
};

export async function registerUserSignup(
  input: SignupInput,
  ipHash: string,
  userAgent: string | null = null,
): Promise<NextResponse> {
  const { name, identifier, password, role, cpf: cpfRaw, email: emailRaw, birthDate: birthDateRaw, origem } = input;
  const trimmed = identifier.trim();
  const isEmail = trimmed.includes('@');
  const email = isEmail ? trimmed.toLowerCase() : (emailRaw?.trim().toLowerCase() || null);

  const fallbackCpf = !isEmail && isValidCpf(trimmed) ? cleanCpf(trimmed) : null;
  const resolvedCpf = cpfRaw?.trim() || fallbackCpf;
  const cpfValue = resolvedCpf ?? `PLACEHOLDER_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  const conflictChecks = [
    ...(email ? [{ email }] : []),
    ...(resolvedCpf ? [{ cpf: resolvedCpf }] : []),
  ];
  const existing = conflictChecks.length > 0
    ? await prisma.user.findFirst({ where: { OR: conflictChecks } })
    : null;
  if (existing) {
    return NextResponse.json({ error: 'CONFLICT', message: 'Conta já existe' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Validação etária obrigatória para autocadastro de atleta (ECA Digital)
  const athleteAgeCheck = validateAthleteSignupAge(role, birthDateRaw);
  if (athleteAgeCheck) return athleteAgeCheck;

  // A0.21: cadastro de responsável é atômico (User + Player + GuardianLink + ConsentRecord).
  if (role === 'RESPONSAVEL') {
    return registerGuardianSignup({ input, email, cpfValue, passwordHash, ipHash, userAgent });
  }

  const user = await prisma.user.create({
    data: { name, email: email ?? `${cpfValue}@local`, cpf: cpfValue, passwordHash, canOperate: true, role: 'ANNOTATOR' },
  });

  const acceptOrigin = origem ?? 'SIGNUP';
  await recordTermsAcceptance({ userId: user.id, kind: 'TERMOS', origin: acceptOrigin, ipHash, userAgent });
  await recordTermsAcceptance({ userId: user.id, kind: 'PRIVACIDADE', origin: acceptOrigin, ipHash, userAgent });

  if (role === 'TREINADOR') {
    await prisma.membership.create({ data: { userId: user.id, kind: 'TREINADOR', status: 'ACTIVE' } });
    let inviteRedeemed = false;
    let inviteError: string | null = null;
    if (input.inviteToken) {
      const redeemed = await redeemCoachInvitation(input.inviteToken, user.id).catch((err) => {
        logger.warn('[SIGNUP POST] Falha ao resgatar convite de treinador:', err);
        return null;
      });
      inviteRedeemed = Boolean(redeemed?.ok);
      if (redeemed && !redeemed.ok) inviteError = redeemed.error;
    }
    const response = NextResponse.json({ id: user.id, name: user.name, role, inviteRedeemed, ...(inviteError ? { inviteError } : {}) }, { status: 201 });
    await issueSignupSession(response, {
      userId: user.id, sessionVersion: user.sessionVersion,
      membershipKind: 'TREINADOR', contextId: 'PARTICULAR', activeArea: 'TREINADOR_AVULSO',
    });
    return response;
  }

  if (role === 'ATLETA' || role === 'ATLETA_AVULSO') {
    const result = await ensureAthletePlayer({
      userId: user.id, name, email: email ?? null,
      role: role as 'ATLETA' | 'ATLETA_AVULSO', cpfRaw: resolvedCpf, birthDateRaw,
    });
    const response = NextResponse.json({ id: user.id, name: user.name, role, ...result }, { status: 201 });
    await issueSignupSession(response, {
      userId: user.id, sessionVersion: user.sessionVersion,
      contextId: 'ATLETA', activeArea: 'ATLETA',
    });
    return response;
  }

  return NextResponse.json({ id: user.id, name: user.name, role }, { status: 201 });
}

export async function signupPost(request: Request, ipHash: string, userAgent: string | null = null): Promise<NextResponse> {
  try {
    const body = (await request.json().catch(() => null)) as SignupInput;
    return registerUserSignup(body, ipHash, userAgent);
  } catch (error) {
    logger.error('[SIGNUP POST]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
