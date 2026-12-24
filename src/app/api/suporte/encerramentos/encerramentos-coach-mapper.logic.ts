import { classifySubscriptionClosureOrigin } from '@/domain/account-closure-audit-rules';
import type { ClosureAuditItem, ClosureImpactedUser } from '@/app/suporte/encerramentos-types';

export const CLOSURE_REASON_LABELS: Record<string, string> = {
  NOT_USING: 'Não usamos mais',
  MIGRATING: 'Migrando para outra plataforma',
  IPCA_DISAGREEMENT: 'Discordância de reajuste IPCA',
  OTHER: 'Outro motivo',
};

function hasCoachRoleForClosure(coach: any, latestSub: any): boolean {
  if ((coach.memberships?.length ?? 0) > 0 || (coach.coachAthleteLinks?.length ?? 0) > 0) return true;
  return ['COACH_START', 'COACH_PRO'].includes(latestSub?.planTier ?? '');
}

function collectCoachImpactedUsers(coach: any, isPastDue: boolean): ClosureImpactedUser[] {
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
  return impactedUsers;
}

function resolveCoachReason(latestSub: any, origin: string): string {
  if (latestSub?.rescissionReason) return CLOSURE_REASON_LABELS[latestSub.rescissionReason] ?? latestSub.rescissionReason;
  return origin === 'REQUESTED' ? 'Solicitação / conta desativada' : 'Falta de pagamento / assinatura cancelada';
}

export function mapCoachClosureItem(coach: any, now: Date): ClosureAuditItem | null {
  const latestSub = coach.subscriptions?.[0] ?? null;
  if (!hasCoachRoleForClosure(coach, latestSub)) return null;

  const origin = classifySubscriptionClosureOrigin({
    isUserActive: coach.isActive,
    subscriptionStatus: latestSub?.status ?? null,
    rescissionReason: latestSub?.rescissionReason ?? null,
    pastDueSince: latestSub?.pastDueSince ?? null,
    now,
  });
  if (!origin) return null;

  const rawDate = latestSub?.pastDueSince ?? latestSub?.updatedAt ?? coach.updatedAt ?? now;
  return {
    id: `coach:${coach.id}`,
    entityKind: 'PERSONAL_COACH',
    entityName: coach.name,
    entityIdentifier: coach.email,
    origin,
    reason: resolveCoachReason(latestSub, origin),
    eventDate: new Date(rawDate).toISOString(),
    impactedUsers: collectCoachImpactedUsers(coach, origin === 'NON_PAYMENT_PAST_DUE'),
  };
}
