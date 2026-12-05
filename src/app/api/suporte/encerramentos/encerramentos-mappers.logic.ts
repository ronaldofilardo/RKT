import { classifySubscriptionClosureOrigin } from '@/domain/account-closure-audit-rules';
import type { ClosureAuditItem, ClosureImpactedUser } from '@/app/suporte/encerramentos-types';

const REASON_LABELS: Record<string, string> = {
  NOT_USING: 'Não usamos mais',
  MIGRATING: 'Migrando para outra plataforma',
  IPCA_DISAGREEMENT: 'Discordância de reajuste IPCA',
  OTHER: 'Outro motivo',
};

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

  const isPastDue = origin === 'NON_PAYMENT_PAST_DUE';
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

  const rawDate = ct.closureDecidedAt ?? latestSub?.pastDueSince ?? latestSub?.updatedAt ?? ct.closureRequestedAt ?? now;
  const reasonCode = ct.closureReason ?? latestSub?.rescissionReason ?? null;
  const reason = reasonCode ? (REASON_LABELS[reasonCode] ?? reasonCode) : (origin === 'REQUESTED' ? 'Solicitação do gestor' : 'Inadimplência / cancelamento de assinatura');

  return {
    id: `club:${ct.id}`,
    entityKind: 'CLUB',
    entityName: ct.name,
    entityIdentifier: ct.cnpj ?? null,
    origin,
    reason,
    eventDate: new Date(rawDate).toISOString(),
    impactedUsers: Array.from(usersMap.values()),
  };
}

export function mapCoachClosureItem(coach: any, now: Date): ClosureAuditItem | null {
  const latestSub = coach.subscriptions?.[0] ?? null;
  const hasCoachRole = (coach.memberships?.length ?? 0) > 0 || (coach.coachAthleteLinks?.length ?? 0) > 0 || ['COACH_START', 'COACH_PRO'].includes(latestSub?.planTier ?? '');
  if (!hasCoachRole) return null;

  const origin = classifySubscriptionClosureOrigin({
    isUserActive: coach.isActive,
    subscriptionStatus: latestSub?.status ?? null,
    rescissionReason: latestSub?.rescissionReason ?? null,
    pastDueSince: latestSub?.pastDueSince ?? null,
    now,
  });
  if (!origin) return null;

  const isPastDue = origin === 'NON_PAYMENT_PAST_DUE';
  const impactedUsers: ClosureImpactedUser[] = [{
    userId: coach.id,
    name: coach.name,
    email: coach.email,
    cpf: coach.cpf ?? null,
    roleLabel: 'Treinador Particular',
    effect: !coach.isActive ? 'ACCESS_BLOCKED' : 'READ_ONLY_MODE',
  }];

  for (const link of coach.coachAthleteLinks ?? []) {
    const u = link.player?.user;
    if (!u || u.id === coach.id) continue;
    impactedUsers.push({
      userId: u.id,
      name: u.name,
      email: u.email,
      cpf: u.cpf ?? null,
      roleLabel: 'Atleta de Treinador Particular',
      effect: isPastDue ? 'READ_ONLY_MODE' : 'PERSONAL_ACCOUNT_KEPT',
    });
  }

  const rawDate = latestSub?.pastDueSince ?? latestSub?.updatedAt ?? coach.updatedAt ?? now;
  const reason = latestSub?.rescissionReason
    ? (REASON_LABELS[latestSub.rescissionReason] ?? latestSub.rescissionReason)
    : (origin === 'REQUESTED' ? 'Solicitação / conta desativada' : 'Falta de pagamento / assinatura cancelada');

  return {
    id: `coach:${coach.id}`,
    entityKind: 'PERSONAL_COACH',
    entityName: coach.name,
    entityIdentifier: coach.email,
    origin,
    reason,
    eventDate: new Date(rawDate).toISOString(),
    impactedUsers,
  };
}
