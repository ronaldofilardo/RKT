import { prisma } from '@/lib/prisma';
import type { BillingTarget } from '@/types/billing';
import { resolveValidUserCpf } from './checkout-cpf.logic';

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

function normalizeCtId(contextId?: string | null): string | null {
  if (!contextId || contextId === 'PARTICULAR' || contextId === 'RESPONSAVEL') return null;
  return contextId.startsWith('ct_') ? contextId.slice(3) : contextId;
}

async function resolveDependentPayer(
  user: { id: string; name: string; cpf: string | null; email: string; guardianLinks: Array<{ playerId: string }> },
  dependentPlayerId: string,
  options?: ResolvePayerOptions,
): Promise<PayerInfo> {
  if (options?.planTarget && options.planTarget !== 'ATLETA_INDEPENDENTE') {
    throw new Error('Plano selecionado não é válido para atleta dependente.');
  }
  const isGuardian = user.guardianLinks.some((l) => l.playerId === dependentPlayerId);
  if (!isGuardian) throw new Error('Você não possui tutela autorizada sobre este dependente.');
  const cpfCnpj = await resolveValidUserCpf(user.id, user.cpf, options?.inputCpf);
  return {
    name: user.name, cpfCnpj, email: user.email,
    externalReference: `PLAYER:${dependentPlayerId}`, isCt: false, playerId: dependentPlayerId,
  };
}

function resolveCtPayer(
  user: { cpf: string | null; email: string; memberships: Array<{ kind: string; ctId: string | null; ct: any }> },
  options?: ResolvePayerOptions,
): PayerInfo | null {
  if (options?.planTarget && options.planTarget !== 'GESTOR_CT') return null;
  const gestorMemberships = user.memberships.filter((m) => m.kind === 'GESTOR' && m.ctId && m.ct);
  const requestedCtId = normalizeCtId(options?.activeContextId);
  const gestorMem = requestedCtId
    ? gestorMemberships.find((m) => m.ctId === requestedCtId)
    : gestorMemberships[0];

  if (options?.planTarget === 'GESTOR_CT' && !gestorMem?.ct) {
    throw new Error('Apenas gestores ativos podem contratar planos de Academia/Clube.');
  }
  if (!gestorMem?.ct) return null;

  return {
    name: gestorMem.ct.legalName || gestorMem.ct.name,
    cpfCnpj: gestorMem.ct.cnpj || user.cpf || '',
    email: gestorMem.ct.email || user.email,
    phone: gestorMem.ct.phone,
    externalReference: `CT:${gestorMem.ct.id}`,
    isCt: true,
    ctId: gestorMem.ct.id,
  };
}

export async function resolveCheckoutPayer(
  userId: string,
  dependentPlayerId?: string,
  options?: ResolvePayerOptions,
): Promise<PayerInfo> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, cpf: true, email: true,
      memberships: { where: { status: 'ACTIVE' }, select: { kind: true, ctId: true, ct: true } },
      guardianLinks: { where: { status: 'ACTIVE' }, select: { playerId: true } },
    },
  });
  if (!user) throw new Error('Usuário autenticado não encontrado no banco.');

  if (dependentPlayerId) return resolveDependentPayer(user, dependentPlayerId, options);

  const ctPayer = resolveCtPayer(user, options);
  if (ctPayer) return ctPayer;

  const cpfCnpj = await resolveValidUserCpf(user.id, user.cpf, options?.inputCpf);
  return { name: user.name, cpfCnpj, email: user.email, externalReference: `USER:${user.id}`, isCt: false };
}
