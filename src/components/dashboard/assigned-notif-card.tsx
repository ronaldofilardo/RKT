'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';
import { formatNotificationMatchup } from '@/components/scoring/doubles-name-abbreviation.logic';
import type { AssignedNotificationItem } from '@/hooks/useAssignedNotifications';

export interface AssignedNotifCardProps {
  notification: AssignedNotificationItem;
  onDismiss: (id: string) => void;
}

export function AssignedNotifCard({ notification, onDismiss }: AssignedNotifCardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { id, payload, derivedMatchId, derivedState, derivedScoreSummary } = notification;
  const [viewing, setViewing] = useState(false);
  const templateId = payload.templateId || payload.matchId;
  const isInProgress = derivedState === 'IN_PROGRESS' || Boolean(derivedScoreSummary);
  const actionLabel = viewing ? 'Abrindo...' : isInProgress ? 'Continuar anotando' : 'Anotar partida';

  useEffect(() => {
    if (derivedMatchId) router.prefetch?.(`/match/${derivedMatchId}/scoring`);
  }, [derivedMatchId, router]);

  const handleOpen = async () => {
    if (viewing) return;
    if (derivedMatchId) {
      setViewing(true);
      router.push(`/match/${derivedMatchId}/scoring`);
      return;
    }
    if (!templateId) return;
    setViewing(true);
    try {
      const res = await fetch(`/api/matches/pool/${templateId}/annotate`, { method: 'POST' });
      if (res.status === 201 || res.status === 200) {
        const json = (await res.json()) as { matchId?: string };
        if (json.matchId) return router.push(`/match/${json.matchId}/scoring`);
      }
      if (res.status === 409) {
        const json = (await res.json()) as { details?: { matchId?: string } | null };
        if (json.details?.matchId) return router.push(`/match/${json.details.matchId}/scoring`);
      }
      const json = await res.json().catch(() => ({}));
      toast({ type: 'error', message: json.message || 'Não foi possível abrir a partida para anotação.' });
    } catch {
      toast({ type: 'error', message: 'Não foi possível abrir a partida para anotação.' });
    } finally {
      setViewing(false);
    }
  };

  return (
    <div data-testid="assigned-notif-card" className="p-4 rounded-lg border border-telemetry-blue/40 bg-telemetry-card relative space-y-2 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-lg leading-none" aria-hidden="true">🎾</span>
        <span className="text-xs font-bold uppercase tracking-wider text-telemetry-blue-light">Você foi designado para anotar</span>
      </div>

      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-telemetry-text-primary">{formatNotificationMatchup(payload)}</p>
        {isInProgress && derivedScoreSummary && (
          <p className="text-xs font-sans tabular-nums text-telemetry-volt">
            Parciais: <span className="font-semibold">{derivedScoreSummary}</span>
          </p>
        )}
        {payload.scheduledAt && (
          <p className="text-xs text-telemetry-text-muted">
            Agendado para: {new Date(payload.scheduledAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
          </p>
        )}
        <p className="text-xs text-telemetry-text-muted">
          Atribuído por: <span className="text-telemetry-text-primary font-medium">{payload.assignedByName}</span>
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={() => onDismiss(id)} className="px-3 py-1.5 text-xs font-medium rounded text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-white/5 transition-colors">
          Dispensar
        </button>
        <button type="button" disabled={viewing} onClick={handleOpen} className="px-3 py-1.5 text-xs font-semibold rounded bg-telemetry-blue hover:bg-telemetry-blue/80 text-white shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
