'use client';

import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import { getMatchFormatDisplayLabel, getMatchFormatShortLabel } from './club-matches.logic';
import { resolveRowAnnotateAction } from './club-match-formatters';
import { resolvePlayerAffiliation } from './gestor-match-display.logic';
import { deriveClubMatchRowMeta } from './club-match-row-view.logic';
import { ClubMatchPlayersCell } from './club-match-players-cell';
import { ClubMatchAnnotatorsCell } from './club-match-annotators-cell';
import { ClubMatchActionsCell } from './club-match-actions-cell';
import { ClubMatchScopeBadge } from './club-match-scope-badge';

interface ClubMatchRowProps {
  group: ClubMatchGroup;
  isReadOnly?: boolean;
  currentUserId?: string;
  currentUserRole?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onAssign?: (match: ClubMatchItem) => void;
  onAnnotate?: (match: ClubMatchItem) => void;
  onFinish?: (match: ClubMatchItem) => void;
  onDelete?: (match: ClubMatchItem) => void;
  onRequestDelete?: (match: ClubMatchItem, reason?: string) => void;
  onEditInfo?: (match: ClubMatchItem) => void;
}

export function ClubMatchRow({
  group, isReadOnly = false, currentUserId, currentUserRole, floating,
  onAssign, onAnnotate, onFinish, onDelete, onRequestDelete, onEditInfo,
}: ClubMatchRowProps) {
  const m = group.matches[0] ?? group.template;
  if (!m) return null;

  const meta = deriveClubMatchRowMeta(group, m, currentUserId, currentUserRole, isReadOnly);
  const annotateAction = resolveRowAnnotateAction(group, m, currentUserId);

  return (
    <tr className="hover:bg-telemetry-elevated/40 transition-colors">
      <td aria-label={`Partida em ${meta.formattedDate}`} className="px-3 py-2 text-xs text-telemetry-text-muted whitespace-nowrap">
        <div className="flex flex-col gap-1 items-start">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-telemetry-text-primary">{meta.formattedDate}</span>
            <span className="text-[11px] text-telemetry-text-muted" title={getMatchFormatDisplayLabel(m.format)}>
              · {getMatchFormatShortLabel(m.format)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {meta.scope && <ClubMatchScopeBadge scope={meta.scope} />}
            {meta.isDoubles && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-telemetry-blue/20 text-telemetry-blue-light border border-telemetry-blue-light/30">
                Duplas
              </span>
            )}
          </div>
        </div>
      </td>
      <ClubMatchPlayersCell
        match={m}
        isDoubles={meta.isDoubles}
        p1Aff={resolvePlayerAffiliation(m.player1, Boolean(m.player1.isClubAthlete))}
        p2Aff={resolvePlayerAffiliation(m.player2, Boolean(m.player2.isClubAthlete))}
        p1PartnerAff={m.player1Partner ? resolvePlayerAffiliation(m.player1Partner, Boolean(m.player1Partner.isClubAthlete)) : null}
        p2PartnerAff={m.player2Partner ? resolvePlayerAffiliation(m.player2Partner, Boolean(m.player2Partner.isClubAthlete)) : null}
      />
      <ClubMatchAnnotatorsCell group={group} matchTitle={meta.matchTitle} currentUserId={currentUserId} floating={floating} />
      <ClubMatchActionsCell
        match={m} isReadOnly={isReadOnly} hasDesignated={meta.hasDesignated} isCreator={meta.isCreator} isManager={meta.isManager} isClubOwned={meta.isClubOwned} isPrivateOrCircle={meta.isPrivateOrCircle}
        canAnnotate={annotateAction.canAnnotate} isAnnotateInProgress={annotateAction.isInProgress} canFinish={Boolean(meta.finishTarget)}
        onAssign={onAssign ? () => onAssign(meta.rootTarget) : undefined}
        onAnnotate={onAnnotate ? () => onAnnotate(annotateAction.target) : undefined}
        onFinish={onFinish && meta.finishTarget ? () => onFinish(meta.finishTarget!) : undefined}
        onDelete={onDelete} onRequestDelete={onRequestDelete} onEditInfo={onEditInfo}
      />
    </tr>
  );
}
