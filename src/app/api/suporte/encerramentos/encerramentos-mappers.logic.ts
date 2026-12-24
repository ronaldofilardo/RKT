import { classifySubscriptionClosureOrigin } from '@/domain/account-closure-audit-rules';
import type { ClosureAuditItem, ClosureImpactedUser } from '@/app/suporte/encerramentos-types';
import { CLOSURE_REASON_LABELS } from './encerramentos-coach-mapper.logic';

export { mapCoachClosureItem } from './encerramentos-coach-mapper.logic';

function collectClubImpactedUsers(ct: any, isPastDue: boolean): ClosureImpactedUser[] {
  const usersMap = new Map<string, ClosureImpactedUser>();
  for (const m of ct.memberships ?? []) {
    if (!m.user) continue;
    usersMap.set(m.user.id, {
      userId: m.user.id,
      name: m.user.name,
      email: m.user.email,
      cpf: m.user.cpf ?? null,
      roleLabel: m.kind === 'GESTOR' ? 'Gestor' : 'Treinador de Clube',
      effect: isPastDue ? 'READ_ONLY_MODE' : 'ACCESS_BLOCKED',
    });
  }
  for (const pc of ct.playerCts ?? []) {
    const u = pc.player?.user;
    if (!u || usersMap.has(u.id)) continue;
    usersMap.set(u.id, {
      userId: u.id,
      name: u.name,
      email: u.email,
      cpf: u.cpf ?? null,
      roleLabel: 'Atleta de Clube',
      effect: isPastDue ? 'READ_ONLY_MODE' : 'PERSONAL_ACCOUNT_KEPT',
    });
  }
  return Array.from(usersMap.values());
}

function resolveClubReason(ct: any, latestSub: any, origin: string): string {
  const reasonCode = ct.closureReason ?? latestSub?.rescissionReason ?? null;
  if (reasonCode) return CLOSURE_REASON_LABELS[reasonCode] ?? reasonCode;
  return origin === 'REQUESTED' ? 'Solicitação do gestor' : 'Inadimplência / cancelamento de assinatura';
}

export function mapClubClosureItem(ct: any, now: Date): ClosureAuditItem | null {
  const latestSub = ct.subscriptions?.[0] ?? null;
  const origin = classifySubscriptionClosureOrigin({
    closureStatus: ct.closureStatus,
    subscriptionStatus: latestSub?.status ?? null,
    rescissionReason: latestSub?.rescissionReason ?? null,
    pastDueSince: latestSub?.pastDueSince ?? null,
    now,
  });
  if (!origin) return null;

  const rawDate = ct.closureDecidedAt ?? latestSub?.pastDueSince ?? latestSub?.updatedAt ?? ct.closureRequestedAt ?? now;
  return {
    id: `club:${ct.id}`,
    entityKind: 'CLUB',
    entityName: ct.name,
    entityIdentifier: ct.cnpj ?? null,
    origin,
    reason: resolveClubReason(ct, latestSub, origin),
    eventDate: new Date(rawDate).toISOString(),
    impactedUsers: collectClubImpactedUsers(ct, origin === 'NON_PAYMENT_PAST_DUE'),
  };
}
