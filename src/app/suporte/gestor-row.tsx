'use client';

import type { MembershipItem, UserItem, TrainingCenter } from './types';

interface GestorRowProps {
  membership: MembershipItem;
  user?: UserItem;
  club?: TrainingCenter;
  onEdit: () => void;
  onRevokeSessions: () => void;
  onGenerateLink: () => void;
}

function resolveGestorBadge(isClosed: boolean, isSuspended: boolean): { label: string; className: string } {
  if (isClosed) return { label: 'Encerrado', className: 'bg-telemetry-error/20 text-telemetry-error' };
  if (isSuspended) return { label: 'Suspenso', className: 'bg-telemetry-alert/20 text-telemetry-alert' };
  return { label: 'Ativo', className: 'bg-telemetry-volt/20 text-telemetry-volt' };
}

export function GestorRow({ membership: m, user, club, onEdit, onRevokeSessions, onGenerateLink }: GestorRowProps) {
  const formattedCpf = user?.cpf ? user.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '-';
  const isClosed = m.status === 'ENDED' || club?.closureStatus === 'APPROVED';
  const isSuspended = !isClosed && (m.status !== 'ACTIVE' || user?.isActive === false || club?.status === 'SUSPENDED');
  const badge = resolveGestorBadge(isClosed, isSuspended);
  const disabledClass = 'text-telemetry-text-muted cursor-not-allowed';

  return (
    <tr className="border-b border-telemetry-border/10 hover:bg-telemetry-elevated/30 transition-colors">
      <td className="px-3 py-3 text-sm text-telemetry-text-primary font-medium">{user?.name || '-'}</td>
      <td className="px-3 py-3 text-sm text-telemetry-text-muted font-sans tabular-nums text-xs">{formattedCpf}</td>
      <td className="px-3 py-3 text-sm text-telemetry-text-muted">{user?.email || '-'}</td>
      <td className="px-3 py-3 text-sm text-telemetry-text-primary">{club?.name || 'Clube não vinculado'}</td>
      <td className="px-3 py-3 text-sm">
        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${badge.className}`}>{badge.label}</span>
      </td>
      <td className="px-3 py-3 text-sm whitespace-nowrap text-right">
        <button
          type="button"
          disabled={isClosed}
          onClick={onGenerateLink}
          className={`text-xs mr-3 font-medium ${isClosed ? disabledClass : 'text-telemetry-alert hover:underline'}`}
          title={isClosed ? 'Clube encerrado — ações indisponíveis' : 'Gerar link de redefinição de senha para o gestor'}
        >
          Link Senha
        </button>
        <button
          type="button"
          disabled={isClosed}
          onClick={onRevokeSessions}
          className={`text-xs mr-3 font-medium ${isClosed ? disabledClass : 'text-telemetry-error hover:underline'}`}
          title={isClosed ? 'Clube encerrado — ações indisponíveis' : 'Derrubar todas as sessões ativas deste gestor'}
        >
          Encerrar Sessões
        </button>
        <button
          type="button"
          disabled={isClosed}
          onClick={onEdit}
          className={`text-xs font-medium ${isClosed ? disabledClass : 'text-telemetry-blue hover:underline'}`}
          title={isClosed ? 'Clube encerrado — ações indisponíveis' : undefined}
        >
          Editar
        </button>
      </td>
    </tr>
  );
}
