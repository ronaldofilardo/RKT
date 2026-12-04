'use client';

import { evaluateClosureTimeline } from '@/domain/closure-timeline-rules';
import type { TrainingCenter } from './types';

const reasonLabels: Record<string, string> = {
  NOT_USING: 'Não usamos mais',
  MIGRATING: 'Migrando para outra plataforma',
  IPCA_DISAGREEMENT: 'Discordância de reajuste',
  OTHER: 'Outro',
};

export function ClubeClosureSubrow({ club }: { club: TrainingCenter }) {
  if (club.closureStatus !== 'PENDING') return null;
  const timeline = evaluateClosureTimeline({
    closureStatus: club.closureStatus,
    closureRequestedAt: club.closureRequestedAt,
    closureDecidedAt: club.closureDecidedAt,
  });
  const ageClass = timeline.aging === 'critical'
    ? 'text-telemetry-error'
    : timeline.aging === 'warn' ? 'text-amber-300' : 'text-telemetry-text-muted';

  return (
    <tr className="bg-telemetry-elevated/50">
      <td colSpan={5} aria-label={`Detalhes do pedido de encerramento de ${club.name}`} className="px-3 py-3 text-xs">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <span className="text-telemetry-text-muted">Pedido em {club.closureRequestedAt ? new Date(club.closureRequestedAt).toLocaleString('pt-BR') : '-'}</span>
          <span className="text-telemetry-text-muted">Motivo: <strong className="text-telemetry-text-primary">{reasonLabels[club.closureReason ?? ''] ?? club.closureReason ?? '-'}</strong></span>
          <span className="text-telemetry-text-muted">Solicitante: <strong className="text-telemetry-text-primary">{club.closureRequestedByName || '-'}</strong> ({club.closureRequestedByEmail || '-'})</span>
          <span className={`font-semibold ${ageClass}`}>há {timeline.daysWaiting} dia(s)</span>
        </div>
      </td>
    </tr>
  );
}
