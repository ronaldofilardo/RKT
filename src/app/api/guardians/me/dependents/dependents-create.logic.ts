import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import { getPrismaUniqueTarget } from '@/lib/prisma-error.logic';
import { invalidateActor } from '@/services/accessService';
import {
  createGuardianTutelaBundle,
  GuardianSignupError,
} from '@/app/api/auth/signup/signup-guardian-tutela.logic';
import { createFamilyAdultBeneficiary } from './family-adult-create.logic';
import type { AddDependentInput } from '@/schemas/guardian-dependent';

export interface CreateGuardianDependentParams {
  guardianUserId: string;
  canOperate: boolean;
  input: AddDependentInput;
  ipHash: string | null;
  userAgent: string | null;
}

export type CreateGuardianDependentResult =
  | { ok: true; playerId: string; adultBeneficiary?: boolean; firstAccessToken?: string; expiresAt?: string; recipientName?: string }
  | { ok: false; status: number; error: string; message: string };

/** Cria e vincula um dependente menor (ECA) ou beneficiário 18+ (Plano Família). */
export async function createGuardianDependent(
  params: CreateGuardianDependentParams,
): Promise<CreateGuardianDependentResult> {
  const { guardianUserId, canOperate, input, ipHash, userAgent } = params;

  if (!isMinor(input.minorBirthDate)) {
    return createFamilyAdultBeneficiary({ guardianUserId, input });
  }

  const ownPlayer = await prisma.player.findFirst({
    where: { userId: guardianUserId },
    select: { birthDate: true },
  });
  if (ownPlayer?.birthDate && isMinor(ownPlayer.birthDate, new Date())) {
    return {
      ok: false,
      status: 403,
      error: 'MINOR_GUARDIAN_PROHIBITED',
      message: 'Menores de 18 anos não podem assumir tutela legal.',
    };
  }

  try {
    const bundle = await prisma.$transaction((tx) =>
      createGuardianTutelaBundle(tx, {
        guardianUserId,
        profile: {
          accessMode: canOperate ? 'SPECTATOR' : 'BASIC',
          minorName: input.minorName,
          minorBirthDate: input.minorBirthDate,
          minorCpf: input.minorCpf,
          relationship: input.relationship as 'PAI' | 'MAE' | 'TUTOR_LEGAL',
          purposes: input.purposes,
          declaration: input.declaration,
          termsVersion: input.termsVersion,
          contentHash: input.contentHash,
        },
        ipHash: ipHash ?? '',
        userAgent,
        origem: 'PANEL_ADD_DEPENDENT',
      }),
    );

    invalidateActor(guardianUserId);
    return { ok: true, playerId: bundle.playerId };
  } catch (error) {
    if (error instanceof GuardianSignupError) {
      return { ok: false, status: error.status, error: error.code, message: error.message };
    }
    const uniqueTarget = getPrismaUniqueTarget(error);
    if (uniqueTarget?.includes('guardian_links')) {
      return { ok: false, status: 409, error: 'MONOTUTELA_CONFLICT', message: 'Este menor já possui um responsável legal ativo.' };
    }
    if (uniqueTarget?.includes('cpf')) {
      return { ok: false, status: 409, error: 'CPF_ALREADY_IN_USE', message: 'Este CPF já está cadastrado para outro atleta.' };
    }
    throw error;
  }
}
