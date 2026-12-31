import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import { ApiError } from '@/lib/errors';
import { ME_USER_SELECT } from '@/app/api/auth/me/me-select.logic';
import { resolveActiveCtForMe } from '@/app/api/auth/me/me-active-ct.logic';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';
import { formatPlanName } from '@/components/billing/billing-formatters.logic';
import { resolveMyBillingCoverage } from './my-billing-coverage.logic';
import type { MyBillingPayload } from './my-billing.types';

export type { MyBillingCoverage, MyBillingInvoiceDto, MyBillingPayload, MyBillingSubscriptionDto } from './my-billing.types';

async function assertNotMinorOrTutored(
  athlete: { id: string; birthDate: Date | null } | null | undefined,
  now: Date,
): Promise<void> {
  if (!athlete) return;
  const hasGuardian = await prisma.guardianLink.findFirst({
    where: { playerId: athlete.id, status: 'ACTIVE', revokedAt: null },
    select: { id: true },
  });
  if (isMinor(athlete.birthDate, now) || Boolean(hasGuardian)) {
    throw new ApiError('FORBIDDEN', { code: 'MINOR_NO_BILLING' }, 403, 'Contas de menores tutelados não possuem módulo financeiro.');
  }
}

function mapSubscriptionDto(
  sub: { id: string; planTier: string; cycle: 'MONTHLY' | 'YEARLY'; status: string; effectiveValue: { toString(): string } | null; currentPeriodEnd: Date | null; pastDueSince: Date | null } | null,
  showPersonalSub: boolean,
  paymentMethod: string | null,
) {
  if (!showPersonalSub || !sub) return null;
  return {
    id: sub.id, planTier: sub.planTier, planLabel: formatPlanName(sub.planTier), cycle: sub.cycle,
    status: sub.status, effectiveValue: sub.effectiveValue?.toString() ?? null, paymentMethod,
    currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null, pastDueSince: sub.pastDueSince?.toISOString() ?? null,
  };
}

function mapInvoiceDto(inv: { id: string; dueDate: Date; value: { toString(): string }; status: string; billingType: string | null; invoiceUrl: string | null; bankSlipUrl: string | null; pixCopiaECola: string | null; paidAt: Date | null }) {
  return {
    id: inv.id, dueDate: inv.dueDate.toISOString(), value: inv.value.toString(), status: inv.status,
    billingType: inv.billingType ?? null, invoiceUrl: inv.invoiceUrl, bankSlipUrl: inv.bankSlipUrl,
    pixCopiaECola: inv.pixCopiaECola, paidAt: inv.paidAt?.toISOString() ?? null,
  };
}

export async function loadMyBillingPayload(
  sessionUser: { id: string; contextId?: string | null; activeArea?: string | null },
  now: Date = new Date(),
): Promise<MyBillingPayload> {
  const dbUser = await prisma.user.findUnique({ where: { id: sessionUser.id }, select: ME_USER_SELECT });
  if (!dbUser) throw new ApiError('NOT_FOUND', {}, 404, 'Usuário não encontrado.');

  const athlete = dbUser.athleteProfile;
  await assertNotMinorOrTutored(athlete, now);

  const dbMemberships = dbUser.memberships ?? [];
  const memberships = dbMemberships.map((m) => ({ kind: m.kind, ctId: m.ctId ?? null, status: m.status }));
  const activeCt = resolveActiveCtForMe(dbMemberships, sessionUser.contextId, sessionUser.activeArea);
  const activeArea = sessionUser.activeArea ?? (dbUser.role === 'ANNOTATOR' ? 'ANOTADOR' : null);

  const [billingState, sub, invoices] = await Promise.all([
    resolveUserBillingState({
      userId: dbUser.id, role: dbUser.role, createdAt: dbUser.createdAt,
      userBillingExempt: Boolean(dbUser.billingExempt), userTrialExpiredAt: dbUser.trialExpiredAt ?? null,
      canOperate: Boolean(dbUser.canOperate), playerId: athlete?.id ?? null,
      activeContextId: sessionUser.contextId ?? null, activeArea, memberships, activeCt,
    }),
    prisma.subscription.findFirst({
      where: { userId: dbUser.id, ctId: null },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, planTier: true, cycle: true, status: true, effectiveValue: true, currentPeriodEnd: true, pastDueSince: true },
    }),
    prisma.invoice.findMany({
      where: { subscription: { userId: dbUser.id, ctId: null } },
      orderBy: { dueDate: 'desc' },
      take: 24,
      select: { id: true, dueDate: true, value: true, status: true, billingType: true, invoiceUrl: true, bankSlipUrl: true, pixCopiaECola: true, paidAt: true },
    }),
  ]);

  const clubName = activeCt?.name ?? athlete?.playerCts?.[0]?.ct?.name ?? null;
  const coverage = resolveMyBillingCoverage(dbUser.role, activeArea, clubName, billingState);
  const paymentMethod = invoices.find((inv) => inv.billingType)?.billingType ?? null;
  const showPersonalSub = Boolean(sub) && coverage.kind !== 'CLUB' && coverage.kind !== 'STAFF';

  return {
    billingState,
    coverage,
    subscription: mapSubscriptionDto(sub, showPersonalSub, paymentMethod),
    invoices: invoices.map(mapInvoiceDto),
  };
}
