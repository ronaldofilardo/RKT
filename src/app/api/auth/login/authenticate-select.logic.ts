import type { Prisma } from '@prisma/client';

/**
 * Seleção explícita de `User` para autenticação (R-50).
 * Evita quebra por colunas não relacionadas ao login em cenários de rollout.
 */
export const AUTH_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  cpf: true,
  passwordHash: true,
  role: true,
  isActive: true,
  mustChangePassword: true,
  sessionVersion: true,
  onboardedAt: true,
  deletionRequestedAt: true,
  deletionScheduledFor: true,
  athleteProfile: {
    select: {
      id: true,
      birthDate: true,
      guardianGate: true,
    },
  },
} satisfies Prisma.UserSelect;

export type AuthUser = Prisma.UserGetPayload<{ select: typeof AUTH_USER_SELECT }>;
