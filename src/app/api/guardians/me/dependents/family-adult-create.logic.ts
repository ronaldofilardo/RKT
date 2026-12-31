import { randomBytes, randomInt } from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { cleanCpf } from '@/core/athlete/cpf';
import { buildAdultPoolDefaults } from '@/core/access/pool';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';
import { issueAthleteFirstAccessLink } from '@/services/athlete-first-access-link.logic';
import { invalidateActor } from '@/services/accessService';
import type { AddDependentInput } from '@/schemas/guardian-dependent';

const FAMILY_QUOTA = 3;

export type FamilyAdultCreateResult =
  | { ok: true; playerId: string; adultBeneficiary: true; firstAccessToken: string; expiresAt: string; recipientName: string }
  | { ok: false; status: number; error: string; message: string };

async function hasActiveFamilyPlanOrExemption(userId: string): Promise<boolean> {
  const sub = await prisma.subscription?.findFirst?.({
    where: { userId, ctId: null, playerId: null, status: 'ACTIVE', planTier: 'FAMILY' },
    select: { id: true },
  });
  if (sub) return true;
  const ex = await loadTargetExemptionState({ userId });
  return Boolean(ex.accessEvaluation?.active && ex.accessGrant?.grantedPlanTier === 'FAMILY');
}

export async function createFamilyAdultBeneficiary(params: {
  guardianUserId: string; input: AddDependentInput;
}): Promise<FamilyAdultCreateResult> {
  const { guardianUserId, input } = params;
  if (!(await hasActiveFamilyPlanOrExemption(guardianUserId))) {
    return { ok: false, status: 403, error: 'FAMILY_PLAN_REQUIRED', message: 'Cadastro de beneficiário maior de 18 anos exige o plano Família ativo.' };
  }

  const [minorCount, adultCount] = await Promise.all([
    prisma.guardianLink.count({ where: { guardianUserId, status: 'ACTIVE', revokedAt: null } }),
    prisma.player.count({ where: { createdByUserId: guardianUserId, guardianGate: 'FAMILY_ADULT' as any } }),
  ]);
  if (minorCount + adultCount >= FAMILY_QUOTA) {
    return { ok: false, status: 409, error: 'FAMILY_QUOTA_REACHED', message: `Limite de ${FAMILY_QUOTA} dependentes/beneficiários do plano Família atingido.` };
  }

  const normalizedEmail = (input.adultEmail ?? '').trim().toLowerCase();
  const clean = cleanCpf(input.minorCpf ?? '');
  if (await prisma.user.findUnique({ where: { email: normalizedEmail }, select: { id: true } })) {
    return { ok: false, status: 409, error: 'EMAIL_ALREADY_IN_USE', message: 'Este e-mail já pertence a outra conta no sistema.' };
  }
  if (clean && (await prisma.user.findFirst({ where: { cpf: clean }, select: { id: true } }))) {
    return { ok: false, status: 409, error: 'CPF_ALREADY_IN_USE', message: 'Este CPF já pertence a outra conta no sistema.' };
  }

  const passwordHash = await bcrypt.hash(randomInt(10000000, 100000000).toString(), 10);
  const birthDate = new Date(input.minorBirthDate);
  const { player, user } = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        name: input.minorName.trim(), email: normalizedEmail, cpf: clean || `DEP_${Date.now()}_${randomBytes(4).toString('hex')}`,
        passwordHash, mustChangePassword: true, tempPasswordExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        role: 'ANNOTATOR', canOperate: true,
      },
    });
    const createdPlayer = await tx.player.create({
      data: {
        name: input.minorName.trim(), email: normalizedEmail, cpf: clean || null, cpfLast2: clean ? clean.slice(-2) : null,
        birthDate, userId: createdUser.id, createdByUserId: guardianUserId, identityStatus: 'CONFIRMED', guardianGate: 'FAMILY_ADULT' as any,
        ...buildAdultPoolDefaults(birthDate),
      },
    });
    await tx.auditLog.create({
      data: {
        actorUserId: guardianUserId, action: 'FAMILY_ADULT_BENEFICIARY_CREATED', resourceType: 'Player', resourceId: createdPlayer.id,
        meta: { beneficiaryUserId: createdUser.id, beneficiaryName: createdPlayer.name, relationship: input.relationship },
      },
    });
    return { player: createdPlayer, user: createdUser };
  });

  const { token, expiresAt } = await issueAthleteFirstAccessLink({
    userId: user.id, userEmail: user.email, ctId: null, issuedByUserId: guardianUserId,
  });
  invalidateActor(guardianUserId);
  return { ok: true, playerId: player.id, adultBeneficiary: true, firstAccessToken: token, expiresAt: expiresAt.toISOString(), recipientName: player.name };
}
