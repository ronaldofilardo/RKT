import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/errors';
import type { BillingTarget } from '@/types/billing';
import { resolveValidUserCpf } from './checkout-cpf.logic';
import { resolveCtPayer, resolveDependentPayer } from './checkout-payer-resolvers.logic';
import { hasActiveFeeDiscountForTarget } from './checkout-exemption.logic';

export interface PayerInfo {
  name: string;
  cpfCnpj: string;
  email: string;
  phone?: string | null;
  externalReference: string;
  isCt: boolean;
  ctId?: string | null;
  playerId?: string | null;
}

export interface ResolvePayerOptions {
  planTarget?: BillingTarget;
  activeContextId?: string | null;
  inputCpf?: string;
}

export async function resolveCheckoutPayer(
  userId: string,
  dependentPlayerId?: string,
  options?: ResolvePayerOptions,
): Promise<PayerInfo> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, cpf: true, email: true, billingExempt: true,
      memberships: { where: { status: 'ACTIVE' }, select: { kind: true, ctId: true, ct: true } },
      guardianLinks: { where: { status: 'ACTIVE' }, select: { playerId: true } },
    },
  });
  if (!user) throw new Error('Usuário autenticado não encontrado no banco.');

  if (dependentPlayerId) return resolveDependentPayer(user, dependentPlayerId, options);

  const ctPayer = await resolveCtPayer(user, options);
  if (ctPayer) return ctPayer;

  if (user.billingExempt && !(await hasActiveFeeDiscountForTarget({ userId: user.id }))) {
    throw new ApiError('ALREADY_EXEMPT', { userId: user.id }, 409, 'Esta conta já possui isenção de cobrança ativa.');
  }
  const cpfCnpj = await resolveValidUserCpf(user.id, user.cpf, options?.inputCpf);
  return { name: user.name, cpfCnpj, email: user.email, externalReference: `USER:${user.id}`, isCt: false };
}
