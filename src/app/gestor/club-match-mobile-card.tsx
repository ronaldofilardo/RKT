'use client';

import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import { getMatchFormatShortLabel } from './club-matches.logic';
import { resolveRowAnnotateAction } from './club-match-formatters';
import { deriveClubMatchRowMeta } from './club-match-row-view.logic';
import { ClubMatchScopeBadge } from './club-match-scope-badge';
import { ClubMatchActionButtons } from './club-match-action-buttons';
import { ClubMatchMobilePlayerLine } from './club-match-mobile-player-line';
import { ClubMatchViewLinks } from './club-match-view-links';
import { formatStaleLabel } from './club-match-live-badge.logic';

interface ClubMatchMobileCardProps {
  group: ClubMatchGroup;
  isReadOnly?: boolean;
  currentUserId?: string;
  currentUserRole?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onAssign?: (match: ClubMatchItem) => void;
  onAnnotate?: (match: ClubMatchItem) => void;
  onFinish?: (match: ClubMatchItem) => void;
  onDelete?: (match: ClubMatchItem) => void;
  onEditInfo?: (match: ClubMatchItem) => void;
}

function getMobileStatusBadge(state: ClubMatchItem['state']) {
  if (state === 'FINISHED') return { label: 'Finalizada', className: 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/35' };
  return { label: state === 'IN_PROGRESS' ? 'Em andamento' : 'Agendada', className: 'bg-telemetry-alert/15 text-telemetry-alert border-telemetry-alert/35' };
}

function isOwnStaleInProgress(m: ClubMatchItem, currentUserId?: string): boolean {
  return Boolean(currentUserId && m.createdByUserId === currentUserId) && m.state === 'IN_PROGRESS' && m.liveActivity?.status === 'STALE';
}

export function ClubMatchMobileCard({
  group, isReadOnly = false, currentUserId, currentUserRole, floating,
  onAssign, onAnnotate, onFinish, onDelete, onEditInfo,
}: ClubMatchMobileCardProps) {
  const m = group.matches[0] ?? group.template;
  if (!m) return null;

  const meta = deriveClubMatchRowMeta(group, m, currentUserId, currentUserRole, isReadOnly);
  const annotateAction = resolveRowAnnotateAction(group, m, currentUserId);
  const statusBadge = getMobileStatusBadge(m.state);

  return (
    <article className="rounded-xl border border-telemetry-border/20 bg-telemetry-card p-3.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-xs text-telemetry-text-muted">
          <span className="font-semibold text-telemetry-text-primary">{meta.formattedDate}</span>
          <span className="ml-1.5">· {getMatchFormatShortLabel(m.format)}</span>
        </div>
        <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${statusBadge.className}`}>
          {statusBadge.label}
        </span>
      </div>

      <div className="text-sm font-semibold text-telemetry-text-primary leading-snug space-y-1">
        <ClubMatchMobilePlayerLine player={m.player1} partner={m.player1Partner} />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-normal text-telemetry-text-muted">vs</span>
          <ClubMatchMobilePlayerLine player={m.player2} partner={m.player2Partner} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {meta.scope && <ClubMatchScopeBadge scope={meta.scope} />}
        {meta.isDoubles && (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-telemetry-blue/20 text-telemetry-blue-light border border-telemetry-blue-light/30">
            Duplas
          </span>
        )}
        {isOwnStaleInProgress(m, currentUserId) && (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-telemetry-elevated text-telemetry-alert border border-telemetry-alert/30">
            {formatStaleLabel(m.liveActivity!)}
          </span>
        )}
        <ClubMatchViewLinks match={m} matchTitle={meta.matchTitle} currentUserId={currentUserId} floating={floating} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-telemetry-border/10">
        <ClubMatchActionButtons
          match={m} isReadOnly={isReadOnly} hasDesignated={meta.hasDesignated}
          isCreator={meta.isCreator} isManager={meta.isManager} isClubOwned={meta.isClubOwned} isPrivateOrCircle={meta.isPrivateOrCircle}
          canAnnotate={annotateAction.canAnnotate} isAnnotateInProgress={annotateAction.isInProgress}
          canFinish={Boolean(meta.finishTarget)}
          onAssign={onAssign ? () => onAssign(meta.rootTarget) : undefined}
          onAnnotate={onAnnotate ? () => onAnnotate(annotateAction.target) : undefined}
          onFinish={onFinish && meta.finishTarget ? () => onFinish(meta.finishTarget!) : undefined}
          onDelete={onDelete} onEditInfo={onEditInfo}
        />
      </div>
    </article>
  );
}
