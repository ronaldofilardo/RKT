import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { cleanCpf, isValidCpf } from '@/core/athlete/cpf';
import { ConflictError } from '@/lib/errors';
import { isPrismaUniqueConflict } from '@/lib/prisma-error.logic';
import { recordTermsAcceptance } from '@/services/terms-acceptance.service';
import { PUBLIC_SIGNUP_CONFLICT_MESSAGE } from './signup-conflict.constants';
import { registerGuardianSignup } from './signup-guardian.logic';
import { validateAthleteSignupAge } from './signup-athlete-validation.logic';
import { handleAthleteSignup, handleCoachSignup } from './signup-role-handlers.logic';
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
  planId?: string | null;
  cycle?: 'MONTHLY' | 'YEARLY' | null;
  guardianProfile?: GuardianProfileInput | null;
};

function resolveSignupIdentity(identifier: string, emailRaw?: string | null, cpfRaw?: string | null) {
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
  return { email, resolvedCpf, cpfValue, conflictChecks };
}

export async function registerUserSignup(
  input: SignupInput,
  ipHash: string,
  userAgent: string | null = null,
): Promise<NextResponse> {
  const { name, identifier, password, role, cpf: cpfRaw, email: emailRaw, birthDate: birthDateRaw, origem } = input;
  const { email, resolvedCpf, cpfValue, conflictChecks } = resolveSignupIdentity(identifier, emailRaw, cpfRaw);

  const existing = conflictChecks.length > 0 ? await prisma.user.findFirst({ where: { OR: conflictChecks } }) : null;
  if (existing) {
    return NextResponse.json({ error: 'CONFLICT', message: PUBLIC_SIGNUP_CONFLICT_MESSAGE }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const athleteAgeCheck = validateAthleteSignupAge(role, birthDateRaw);
  if (athleteAgeCheck) return athleteAgeCheck;

  // A0.21: cadastro de responsável é atômico (User + Player + GuardianLink + ConsentRecord).
  if (role === 'RESPONSAVEL') {
    return registerGuardianSignup({ input, email, cpfValue, passwordHash, ipHash, userAgent });
  }

  const user = await prisma.user.create({
    data: { name, email: email ?? `${cpfValue}@local`, cpf: cpfValue, passwordHash, canOperate: true, role: 'ANNOTATOR' },
  });

  try {
    const acceptOrigin = origem ?? 'SIGNUP';
    await recordTermsAcceptance({ userId: user.id, kind: 'TERMOS', origin: acceptOrigin, ipHash, userAgent });
    await recordTermsAcceptance({ userId: user.id, kind: 'PRIVACIDADE', origin: acceptOrigin, ipHash, userAgent });

    if (role === 'TREINADOR') return await handleCoachSignup({ user, role, inviteToken: input.inviteToken });
    if (role === 'ATLETA' || role === 'ATLETA_INDEPENDENTE' || role === 'ATLETA_AVULSO') {
      return await handleAthleteSignup({ user, role: 'ATLETA', email, resolvedCpf, birthDateRaw });
    }
    return NextResponse.json({ id: user.id, name: user.name, role }, { status: 201 });
  } catch (error) {
    // Evita deixar conta órfã (que geraria 409 "Conta já existe" no retry do usuário).
    await prisma.user.delete({ where: { id: user.id } }).catch((cleanupErr) => {
      logger.error('[SIGNUP CLEANUP] Falha ao reverter usuário órfão:', cleanupErr);
    });
    throw error;
  }
}

export async function signupPost(request: Request, ipHash: string, userAgent: string | null = null): Promise<NextResponse> {
  try {
    const body = (await request.json().catch(() => null)) as SignupInput;
    return await registerUserSignup(body, ipHash, userAgent);
  } catch (error) {
    if (error instanceof ConflictError || isPrismaUniqueConflict(error)) {
      return NextResponse.json({ error: 'CONFLICT', message: PUBLIC_SIGNUP_CONFLICT_MESSAGE }, { status: 409 });
    }
    logger.error('[SIGNUP POST]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR', message: 'Erro interno do servidor' }, { status: 500 });
  }
}
