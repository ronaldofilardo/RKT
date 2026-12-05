import { prisma } from '@/lib/prisma';

/** Resolve o ctId ativo apenas quando o contexto não é PARTICULAR nem ATLETA. */
export function resolveActiveCtId(
  activeContextId: string | null | undefined,
  activeArea: string | null | undefined,
  memberships: Array<{ kind: string; ctId: string | null; status: string }>,
): string | null {
  if (activeContextId === 'PARTICULAR' || activeArea === 'TREINADOR_AVULSO' || activeArea === 'ATLETA') {
    return null;
  }
  if (activeContextId) {
    return activeContextId.startsWith('ct_') ? activeContextId.slice(3) : activeContextId;
  }
  if (activeArea === 'GESTOR') {
    return memberships.find((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && m.ctId)?.ctId ?? null;
  }
  return null;
}

/** Verifica se o usuário possui assinatura particular ativa (ctId nulo). */
export async function hasPersonalActiveSubscription(userId: string): Promise<boolean> {
  if (typeof prisma.subscription?.findFirst !== 'function') return false;
  const sub = await prisma.subscription.findFirst({
    where: { userId, ctId: null, status: 'ACTIVE' },
    select: { id: true },
  });
  return Boolean(sub);
}
