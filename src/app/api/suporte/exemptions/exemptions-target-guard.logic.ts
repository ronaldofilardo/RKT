import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/errors';
import { isProtectedTarget } from '@/app/api/support/access-requests/support-access.logic';
import { isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';

export interface ExemptionTargetProfile {
  isGuardian: boolean;
  isBasicGuardian: boolean;
  hasActiveSubscription: boolean;
}

const NON_GUARDIAN_PROFILE: ExemptionTargetProfile = {
  isGuardian: false,
  isBasicGuardian: false,
  hasActiveSubscription: false,
};

export async function loadExemptionTargetProfile(
  targetType: 'CT' | 'USER',
  targetId: string,
): Promise<ExemptionTargetProfile> {
  if (targetType !== 'USER') return NON_GUARDIAN_PROFILE;
  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: {
      canOperate: true,
      guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { id: true }, take: 1 },
      subscriptions: { where: { status: 'ACTIVE', ctId: null }, select: { id: true }, take: 1 },
    },
  });
  if (!user) return NON_GUARDIAN_PROFILE;
  const isGuardian = Array.isArray(user.guardianLinks) && user.guardianLinks.length > 0;
  const hasActiveSubscription = Array.isArray(user.subscriptions) && user.subscriptions.length > 0;
  const isBasicGuardian = isGuardian && user.canOperate === false && !hasActiveSubscription;
  return { isGuardian, isBasicGuardian, hasActiveSubscription };
}

export async function assertEligibleExemptionTarget(
  actorUserId: string,
  targetType: 'CT' | 'USER',
  targetId: string,
  hasAccessGrant: boolean,
  grantedPlanTier?: string | null,
): Promise<void> {
  if (targetType === 'CT') {
    const ct = await prisma.trainingCenter.findUnique({ where: { id: targetId }, select: { id: true } });
    if (!ct) throw new ApiError('NOT_FOUND', { targetId }, 404, 'Academia não encontrada.');
    return;
  }
  if (actorUserId === targetId) {
    throw new ApiError('FORBIDDEN', { targetId }, 403, 'Operador de suporte não pode conceder isenção para si mesmo.');
  }
  if (await isProtectedTarget(targetId)) {
    throw new ApiError('FORBIDDEN', { targetId }, 403, 'Contas de Suporte e Administração não podem receber isenção.');
  }
  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: {
      id: true,
      canOperate: true,
      guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { id: true }, take: 1 },
    },
  });
  if (!user) throw new ApiError('NOT_FOUND', { targetId }, 404, 'Usuário não encontrado.');

  const isBasicGuardian = Array.isArray(user.guardianLinks) && user.guardianLinks.length > 0 && user.canOperate === false;
  if (hasAccessGrant && isBasicGuardian && !isGrantedGuardianPlanTier(grantedPlanTier)) {
    throw new ApiError(
      'VALIDATION_ERROR',
      { targetId },
      400,
      'Conta Básica não anota partidas. Selecione o plano Responsável Pro ou Família para conceder acesso gratuito.',
    );
  }
}
