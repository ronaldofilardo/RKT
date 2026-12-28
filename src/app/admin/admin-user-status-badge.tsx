'use client';

import type { AdminUserAccessStatus } from '@/services/admin-user-access-status.logic';

const BADGES: Record<AdminUserAccessStatus, { label: string; cls: string }> = {
  ACTIVE: { label: 'Ativo', cls: 'bg-telemetry-volt/20 text-telemetry-volt' },
  USER_INACTIVE: { label: 'Desativado', cls: 'bg-telemetry-error/20 text-telemetry-error' },
  CLUB_CLOSED_BLOCKED: { label: 'Bloqueado (clube encerrado)', cls: 'bg-telemetry-error/20 text-telemetry-error' },
  CLUB_SUSPENDED_BLOCKED: { label: 'Bloqueado (clube suspenso)', cls: 'bg-telemetry-error/20 text-telemetry-error' },
  CLUB_CLOSED_PERSONAL_KEPT: { label: 'Bloqueado no clube · Pessoal', cls: 'bg-telemetry-alert/20 text-telemetry-alert' },
  COACH_CANCELED_PERSONAL_KEPT: { label: 'Treinador cancelado · Pessoal', cls: 'bg-telemetry-alert/20 text-telemetry-alert' },
  PAST_DUE: { label: 'Em atraso / Cancelado', cls: 'bg-telemetry-orange/20 text-telemetry-orange-light' },
  EXPIRED: { label: 'Modo consulta', cls: 'bg-telemetry-elevated text-telemetry-text-muted' },
};

export function AdminUserStatusBadge({
  status = 'ACTIVE',
  detail,
}: {
  status?: AdminUserAccessStatus;
  detail?: string | null;
}) {
  const badge = BADGES[status] ?? BADGES.ACTIVE;
  return (
    <div className="flex flex-col items-start gap-0.5">
      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold leading-tight inline-block ${badge.cls}`}>
        {badge.label}
      </span>
      {detail && <span className="text-[10px] text-telemetry-text-muted">{detail}</span>}
    </div>
  );
}
