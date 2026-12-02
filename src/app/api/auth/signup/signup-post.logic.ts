import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { CURRENT_TERMS_VERSION } from '@/core/access';
import { cleanCpf, isValidCpf } from '@/core/athlete/cpf';
import { ensureAthletePlayer } from './signup-athlete.logic';
import { registerGuardianSignup } from './signup-guardian.logic';
import { validateAthleteSignupAge } from './signup-athlete-validation.logic';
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
  guardianProfile?: GuardianProfileInput | null;
};

export async function registerUserSignup(input: SignupInput, ipHash: string): Promise<NextResponse> {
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

  const passwordHash = await bcrypt.hash(password, 10);

  // Validação etária obrigatória para autocadastro de atleta (ECA Digital)
  const athleteAgeCheck = validateAthleteSignupAge(role, birthDateRaw);
  if (athleteAgeCheck) return athleteAgeCheck;

  // A0.21: cadastro de responsável é atômico (User + Player + GuardianLink + ConsentRecord).
  if (role === 'RESPONSAVEL') {
    return registerGuardianSignup({ input, email, cpfValue, passwordHash, ipHash });
  }

  const user = await prisma.user.create({
    data: { name, email: email ?? `${cpfValue}@local`, cpf: cpfValue, passwordHash, canOperate: true, role: 'ANNOTATOR' },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: user.id, action: 'TERMS_ACCEPTED', resourceType: 'User', resourceId: user.id,
      meta: { termsVersion: CURRENT_TERMS_VERSION, origem },
    },
  });

  if (role === 'TREINADOR') {
    await prisma.membership.create({
      data: { userId: user.id, kind: 'TREINADOR', status: 'ACTIVE' },
    });
    return NextResponse.json({ id: user.id, name: user.name, role }, { status: 201 });
  }

  if (role === 'ATLETA' || role === 'ATLETA_AVULSO' || role === 'ATLETA_CLUBE') {
    const result = await ensureAthletePlayer({
      userId: user.id,
      name,
      email: email ?? null,
      role: role as 'ATLETA' | 'ATLETA_AVULSO' | 'ATLETA_CLUBE',
      cpfRaw: resolvedCpf,
      birthDateRaw,
    });
    return NextResponse.json(
      { id: user.id, name: user.name, role, ...result },
      { status: 201 },
    );
  }

  return NextResponse.json({ id: user.id, name: user.name, role }, { status: 201 });
}

export async function signupPost(request: Request, ipHash: string): Promise<NextResponse> {
  try {
    const body = (await request.json().catch(() => null)) as SignupInput;
    return registerUserSignup(body, ipHash);
  } catch (error) {
    logger.error('[SIGNUP POST]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
