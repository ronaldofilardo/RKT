'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { appPath } from '@/core/access/app-path.logic';
import { Badge } from '@/components/ui/badge';
import { NavIcon } from '@/components/ui/nav-icons';
import type { GuardianDependentMatchItem } from '@/app/api/guardians/me/matches/matches-read.logic';

const VISIBILITY_LABEL: Record<string, string> = { PUBLIC: 'Pública', CIRCLE: 'Círculo', PRIVATE: 'Privada' };

function stateBadge(state: string) {
  if (state === 'IN_PROGRESS') return <Badge variant="volt" size="sm" className="animate-pulse">Em Andamento</Badge>;
  if (state === 'FINISHED') return <Badge variant="success" size="sm">Concluída</Badge>;
  if (state === 'CANCELLED') return <Badge variant="danger" size="sm">Cancelada</Badge>;
  return <Badge variant="warning" size="sm">Agendada</Badge>;
}

interface DependentMatchRowProps {
  match: GuardianDependentMatchItem;
  isOwn: boolean;
  canAnnotate: boolean;
  annotatingId: string | null;
  onAnnotate: (targetId: string) => void;
}

interface DependentMatchFooterProps {
  trainingCenterName: string | null;
  targetAnnotationId: string | null | undefined;
  targetState: string | null | undefined;
  canStartNew: boolean;
  annotateTarget: string;
  annotatingId: string | null;
  onAnnotate: (targetId: string) => void;
}

function DependentMatchFooter({
  trainingCenterName, targetAnnotationId, targetState, canStartNew, annotateTarget, annotatingId, onAnnotate,
}: DependentMatchFooterProps) {
  if (!trainingCenterName && !targetAnnotationId && !canStartNew) return null;
  const showContinue = Boolean(targetAnnotationId) && targetState !== 'FINISHED' && targetState !== 'CANCELLED';
  return (
    <div className="text-xs text-telemetry-text-muted border-t border-telemetry-border/15 pt-2 flex flex-wrap items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5">
        {trainingCenterName ? <><NavIcon itemKey="building" className="h-3.5 w-3.5 shrink-0" />Academia: <strong className="text-telemetry-text-primary">{trainingCenterName}</strong></> : null}
      </span>
      <div className="flex items-center gap-3">
        {canStartNew && (
          <button type="button" disabled={annotatingId === annotateTarget} onClick={() => onAnnotate(annotateTarget)} className="inline-flex items-center min-h-[44px] sm:min-h-[32px] font-semibold text-telemetry-blue hover:underline whitespace-nowrap disabled:opacity-50">
            {annotatingId === annotateTarget ? 'Abrindo...' : 'Anotar'}
          </button>
        )}
        {showContinue && (
          <Link href={appPath('RESPONSAVEL', `/match/${targetAnnotationId}/scoring`) as Route} className="inline-flex items-center min-h-[44px] sm:min-h-[32px] font-semibold text-telemetry-blue hover:underline whitespace-nowrap">Continuar anotação</Link>
        )}
        {targetAnnotationId && (
          <Link href={appPath('RESPONSAVEL', `/match/${targetAnnotationId}/report`) as Route} className="inline-flex items-center min-h-[44px] sm:min-h-[32px] font-medium text-telemetry-text-primary hover:underline whitespace-nowrap">Ver relatório</Link>
        )}
      </div>
    </div>
  );
}

export function DependentMatchRow({ match: m, isOwn, canAnnotate, annotatingId, onAnnotate }: DependentMatchRowProps) {
  const targetAnnotationId = isOwn ? m.id : m.myAnnotationId;
  const targetState = isOwn ? m.state : m.myAnnotationState;
  const canStartNew = !isOwn && !m.myAnnotationId && canAnnotate && m.state !== 'FINISHED' && m.state !== 'CANCELLED';
  const annotateTarget = m.annotateTargetId ?? m.id;
  const displayDate = new Date(m.scheduledAt ?? m.createdAt).toLocaleDateString('pt-BR');

  return (
    <div className="p-3.5 bg-telemetry-elevated border border-telemetry-border/20 rounded-xl space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-sm font-bold text-telemetry-text-primary min-w-0">
          {m.dependentName} <span className="text-telemetry-text-muted font-normal text-xs">vs</span> {m.opponentName}
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {m.isDesignatedToMe && <Badge variant="info" size="sm">Designado para anotar</Badge>}
          <Badge variant="neutral" size="sm">{VISIBILITY_LABEL[m.visibility] ?? 'Privada'}</Badge>
          {stateBadge(m.state)}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-telemetry-text-muted">
        <div className="flex items-center gap-1.5"><NavIcon itemKey="user" className="h-3.5 w-3.5 shrink-0" /><span><span className="text-telemetry-text-primary font-medium">Criado por:</span> {m.createdByName}</span></div>
        <div className="flex items-center gap-1.5"><NavIcon itemKey="edit" className="h-3.5 w-3.5 shrink-0" /><span><span className="text-telemetry-text-primary font-medium">Anotador:</span> {m.annotatorName}</span></div>
        <div className="flex items-center gap-1.5"><NavIcon itemKey="calendar" className="h-3.5 w-3.5 shrink-0" /><span><span className="text-telemetry-text-primary font-medium">Data:</span> {displayDate}</span></div>
      </div>
      <DependentMatchFooter trainingCenterName={m.trainingCenterName} targetAnnotationId={targetAnnotationId} targetState={targetState} canStartNew={canStartNew} annotateTarget={annotateTarget} annotatingId={annotatingId} onAnnotate={onAnnotate} />
    </div>
  );
}
