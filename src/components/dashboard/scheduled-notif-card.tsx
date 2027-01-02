'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from '@/components/Toast';
import { formatNotificationMatchup } from '@/components/scoring/doubles-name-abbreviation.logic';
import type { ScheduledNotificationItem } from '@/hooks/useScheduledNotifications';
import { TennisBallIcon } from '@/components/ui/tennis-ball-icon';
import { openPoolMatchForAnnotation } from './pool-annotate.api';

export interface ScheduledNotifCardProps {
  notification: ScheduledNotificationItem;
  onDismiss: (id: string) => void;
}

export function ScheduledNotifCard({ notification, onDismiss }: ScheduledNotifCardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { id, payload } = notification;
  const [viewing, setViewing] = useState(false);
  const templateId = payload.templateId || payload.matchId;

  const handleAnnotateOrView = async () => {
    if (!templateId || viewing) return;
    setViewing(true);
    try {
      const result = await openPoolMatchForAnnotation(templateId, 'Não foi possível abrir a partida.');
      if (result.ok) return router.push(`/match/${result.matchId}/scoring`);
      toast({ type: 'error', message: result.message });
    } catch {
      toast({ type: 'error', message: 'Não foi possível abrir a partida.' });
    } finally {
      setViewing(false);
    }
  };

  return (
    <div data-testid="scheduled-notif-card" className="p-4 rounded-lg border border-telemetry-volt/30 bg-telemetry-card relative space-y-2 shadow-sm">
      <div className="flex items-center gap-2">
        <TennisBallIcon className="w-4 h-4 text-telemetry-volt shrink-0" />
        <span className="text-xs font-semibold text-telemetry-volt">Partida criada por outro usuário</span>
      </div>

      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-telemetry-text-primary">{formatNotificationMatchup(payload)}</p>
        {payload.scheduledAt && (
          <p className="text-xs text-telemetry-text-muted">
            Agendado para: {new Date(payload.scheduledAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
          </p>
        )}
        {payload.createdByName && (
          <p className="text-xs text-telemetry-text-muted flex items-center gap-1.5 flex-wrap">
            <span>Criado por: <span className="text-telemetry-text-primary font-medium">{payload.createdByName}</span></span>
            {payload.creatorRole && (
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-telemetry-volt/15 text-telemetry-volt border border-telemetry-volt/30">
                {payload.creatorRole}
              </span>
            )}
          </p>
        )}
        {payload.tournamentName && (
          <p className="text-xs text-telemetry-text-muted">
            Torneio: <span className="text-telemetry-text-primary font-medium">{payload.tournamentName}</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={() => onDismiss(id)} className="px-3 py-1.5 text-xs font-medium rounded text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors">
          Dispensar
        </button>
        <button type="button" disabled={viewing} onClick={handleAnnotateOrView} className="px-3 py-1.5 text-xs font-semibold rounded bg-telemetry-volt text-telemetry-base hover:bg-telemetry-volt/90 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {viewing ? 'Abrindo...' : 'Anotar minha versão'}
        </button>
      </div>
    </div>
  );
}
