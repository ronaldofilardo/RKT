'use client';

import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import { getMatchFormatShortLabel } from './club-matches.logic';
import { canFinishClubMatchGroup, resolveRowAnnotateAction } from './club-match-formatters';
import { deriveClubMatchRowMeta } from './club-match-row-view.logic';
import { ClubMatchScopeBadge } from './club-match-scope-badge';
import { ClubMatchActionButtons } from './club-match-action-buttons';

interface ClubMatchMobileCardProps {
  group: ClubMatchGroup;
  isReadOnly?: boolean;
  currentUserId?: string;
  currentUserRole?: string;
  onAssign?: (match: ClubMatchItem) => void;
  onAnnotate?: (match: ClubMatchItem) => void;
  onFinish?: (match: ClubMatchItem) => void;
  onDelete?: (match: ClubMatchItem) => void;
  onEditInfo?: (match: ClubMatchItem) => void;
}

export function ClubMatchMobileCard({
  group, isReadOnly = false, currentUserId, currentUserRole,
  onAssign, onAnnotate, onFinish, onDelete, onEditInfo,
}: ClubMatchMobileCardProps) {
  const m = group.matches[0] ?? group.template;
  if (!m) return null;

  const meta = deriveClubMatchRowMeta(group, m, currentUserId, currentUserRole);
  const annotateAction = resolveRowAnnotateAction(group, m, currentUserId);
  const canFinish = canFinishClubMatchGroup(group, currentUserId, meta.isManager, isReadOnly);
  const p1 = m.player1Partner ? `${m.player1.name} / ${m.player1Partner.name}` : m.player1.name;
  const p2 = m.player2Partner ? `${m.player2.name} / ${m.player2Partner.name}` : m.player2.name;
  const statusLabel = m.state === 'FINISHED' ? 'Finalizada' : m.state === 'IN_PROGRESS' ? 'Em andamento' : 'Agendada';
  const statusClass = m.state === 'FINISHED'
    ? 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/35'
    : 'bg-telemetry-alert/15 text-telemetry-alert border-telemetry-alert/35';

  return (
    <article className="rounded-xl border border-telemetry-border/20 bg-telemetry-card p-3.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-xs text-telemetry-text-muted">
          <span className="font-semibold text-telemetry-text-primary">{meta.formattedDate}</span>
          <span className="ml-1.5">· {getMatchFormatShortLabel(m.format)}</span>
        </div>
        <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${statusClass}`}>
          {statusLabel}
        </span>
      </div>

      <div className="text-sm font-semibold text-telemetry-text-primary leading-snug">
        <span>{p1}</span>
        <span className="mx-1.5 text-xs font-normal text-telemetry-text-muted">vs</span>
        <span>{p2}</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {meta.scope && <ClubMatchScopeBadge scope={meta.scope} />}
        {meta.isDoubles && (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-telemetry-blue/20 text-telemetry-blue-light border border-telemetry-blue-light/30">
            Duplas
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-telemetry-border/10">
        <ClubMatchActionButtons
          match={m} isReadOnly={isReadOnly} hasDesignated={meta.hasDesignated}
          isCreator={meta.isCreator} isManager={meta.isManager}
          canAnnotate={annotateAction.canAnnotate} isAnnotateInProgress={annotateAction.isInProgress}
          canFinish={canFinish}
          onAssign={onAssign ? () => onAssign(meta.rootTarget) : undefined}
          onAnnotate={onAnnotate ? () => onAnnotate(annotateAction.target) : undefined}
          onFinish={onFinish ? () => onFinish(meta.rootTarget) : undefined}
          onDelete={onDelete} onEditInfo={onEditInfo}
        />
      </div>
    </article>
  );
}
