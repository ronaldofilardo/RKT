'use client';

import type { AdminUser } from '@/services/adminClient';

export function AdminUsersSummary({ users }: { users: AdminUser[] }) {
  const blockedByClub = users.filter(
    (u) => u.accessStatus === 'CLUB_CLOSED_BLOCKED' || u.accessStatus === 'CLUB_SUSPENDED_BLOCKED' || u.accessStatus === 'CLUB_CLOSED_PERSONAL_KEPT',
  ).length;
  const keptPersonal = users.filter(
    (u) => u.accessStatus === 'CLUB_CLOSED_PERSONAL_KEPT' || u.accessStatus === 'COACH_CANCELED_PERSONAL_KEPT',
  ).length;
  const pastDueOrInactive = users.filter(
    (u) => u.accessStatus === 'PAST_DUE' || u.accessStatus === 'USER_INACTIVE',
  ).length;
  const exemptCount = users.filter((u) => Boolean(u.billingExempt)).length;

  const cards = [
    { label: 'Total listados', value: users.length, cls: 'text-telemetry-text-primary' },
    { label: 'Bloqueados por clube', value: blockedByClub, cls: 'text-telemetry-error' },
    { label: 'Conta pessoal mantida', value: keptPersonal, cls: 'text-telemetry-alert' },
    { label: 'Inadimplentes / Desativados', value: pastDueOrInactive, cls: 'text-telemetry-orange-light' },
    { label: 'Isentos de cobrança', value: exemptCount, cls: 'text-telemetry-volt' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-telemetry-card border border-telemetry-border/20 rounded-lg p-3">
          <p className="text-[11px] text-telemetry-text-muted">{card.label}</p>
          <p className={`text-xl font-bold mt-0.5 tabular-nums ${card.cls}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
