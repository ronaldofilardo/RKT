'use client';

import type { MembershipItem, TrainingCenter, UserItem } from './types';

export interface GestorEntry {
  membership: MembershipItem;
  user?: UserItem;
}

interface GestorItemProps {
  entry: GestorEntry;
  club?: TrainingCenter;
  onEdit: (user: UserItem) => void;
  onRevokeSessions: (user: UserItem) => void;
  onGenerateLink: (user: UserItem) => void;
}

function resolveGestorBadge(isClosed: boolean, isSuspended: boolean): { label: string; className: string } {
  if (isClosed) return { label: 'Encerrado', className: 'bg-telemetry-error/20 text-telemetry-error' };
  if (isSuspended) return { label: 'Suspenso', className: 'bg-telemetry-alert/20 text-telemetry-alert' };
  return { label: 'Ativo', className: 'bg-telemetry-volt/20 text-telemetry-volt' };
}

function formatCpf(cpf?: string): string {
  return cpf ? cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '-';
}

function computeGestorFlags(m: MembershipItem, user?: UserItem, club?: TrainingCenter) {
  const isClosed = m.status === 'ENDED' || club?.closureStatus === 'APPROVED';
  const isSuspended = !isClosed && (m.status !== 'ACTIVE' || user?.isActive === false || club?.status === 'SUSPENDED');
  return { isClosed, isSuspended, disabled: isClosed || !user };
}

export function ClubeGestorItemRow({ entry, club, onEdit, onRevokeSessions, onGenerateLink }: GestorItemProps) {
  const { membership: m, user } = entry;
  const { isClosed, isSuspended, disabled } = computeGestorFlags(m, user, club);
  const badge = resolveGestorBadge(isClosed, isSuspended);
  const closedTip = isClosed ? 'Clube encerrado — ações indisponíveis' : undefined;
  const btnClass = (activeClass: string) => (disabled ? 'text-telemetry-text-muted cursor-not-allowed' : `${activeClass} hover:underline`);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
        <span className="font-semibold text-telemetry-text-primary">{user?.name || '-'}</span>
        <span className="text-telemetry-text-muted font-sans tabular-nums">{formatCpf(user?.cpf)}</span>
        <span className="text-telemetry-text-muted">{user?.email || '-'}</span>
        <span className={`px-2 py-0.5 rounded font-semibold ${badge.className}`}>{badge.label}</span>
      </div>
      <div className="flex items-center gap-3 whitespace-nowrap">
        <button
          type="button"
          disabled={disabled}
          onClick={() => user && onGenerateLink(user)}
          className={`font-medium ${btnClass('text-telemetry-alert')}`}
          title={closedTip ?? 'Gerar link de redefinição de senha para o gestor'}
        >
          Link Senha
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => user && onRevokeSessions(user)}
          className={`font-medium ${btnClass('text-telemetry-error')}`}
          title={closedTip ?? 'Derrubar todas as sessões ativas deste gestor'}
        >
          Encerrar Sessões
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => user && onEdit(user)}
          className={`font-medium ${btnClass('text-telemetry-blue')}`}
          title={closedTip}
        >
          Editar Gestor
        </button>
      </div>
    </div>
  );
}
