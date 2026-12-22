'use client';

import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import { getMatchFormatDisplayLabel, getMatchFormatShortLabel } from './club-matches.logic';
import { canFinishClubMatchGroup, resolveRowAnnotateAction } from './club-match-formatters';
import { resolvePlayerAffiliation } from './gestor-match-display.logic';
import { getGroupScheduledDate } from './club-matches-sort.logic';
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

  const scheduledDate = getGroupScheduledDate(group);
  const formattedDate = scheduledDate
    ? new Date(scheduledDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })
    : 'Sem data';

  const isDoubles = m.matchType === 'DOUBLES' || Boolean(m.player1Partner || m.player2Partner);
  const p1Side = m.player1Partner ? `${m.player1?.name || 'Jogador 1'} / ${m.player1Partner.name}` : (m.player1?.name || 'Jogador 1');
  const p2Side = m.player2Partner ? `${m.player2?.name || 'Jogador 2'} / ${m.player2Partner.name}` : (m.player2?.name || 'Jogador 2');
  const matchTitle = isDoubles ? `[Duplas] ${p1Side} × ${p2Side}` : `${p1Side} × ${p2Side}`;

  const coaches = group.template?.assignedCoaches ?? group.source?.assignedCoaches ?? [];
  const hasDesignated = coaches.length > 0 || Boolean(group.template?.assignedCoach ?? group.source?.assignedCoach ?? m.assignedCoach);
  const rootTarget = group.template ?? m;
  const isCreator = currentUserId ? rootTarget.createdByUserId === currentUserId : true;
  const isManager = currentUserRole === 'GESTOR';
  const scope = group.source?.eventScope ?? m.eventScope;
  const annotateAction = resolveRowAnnotateAction(group, m, currentUserId);
  const canFinish = canFinishClubMatchGroup(group, currentUserId, isManager, isReadOnly);

  return (
    <tr className="hover:bg-telemetry-elevated/40 transition-colors">
      <td aria-label={`Partida em ${formattedDate}`} className="px-3 py-2 text-xs text-telemetry-text-muted whitespace-nowrap">
        <div className="flex flex-col gap-1 items-start">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-telemetry-text-primary">{formattedDate}</span>
            <span className="text-[11px] text-telemetry-text-muted" title={getMatchFormatDisplayLabel(m.format)}>
              · {getMatchFormatShortLabel(m.format)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {scope && <ClubMatchScopeBadge scope={scope} />}
            {isDoubles && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-telemetry-blue/20 text-telemetry-blue-light border border-telemetry-blue-light/30">
                Duplas
              </span>
            )}
          </div>
        </div>
      </td>
      <ClubMatchPlayersCell
        match={m}
        isDoubles={isDoubles}
        p1Aff={resolvePlayerAffiliation(m.player1, Boolean(m.player1.isClubAthlete))}
        p2Aff={resolvePlayerAffiliation(m.player2, Boolean(m.player2.isClubAthlete))}
        p1PartnerAff={m.player1Partner ? resolvePlayerAffiliation(m.player1Partner, Boolean(m.player1Partner.isClubAthlete)) : null}
        p2PartnerAff={m.player2Partner ? resolvePlayerAffiliation(m.player2Partner, Boolean(m.player2Partner.isClubAthlete)) : null}
      />
      <ClubMatchAnnotatorsCell
        group={group}
        matchTitle={matchTitle}
        currentUserId={currentUserId}
        floating={floating}
      />
      <ClubMatchActionsCell
        match={m} isReadOnly={isReadOnly} hasDesignated={hasDesignated} isCreator={isCreator} isManager={isManager}
        canAnnotate={annotateAction.canAnnotate} isAnnotateInProgress={annotateAction.isInProgress} canFinish={canFinish}
        onAssign={onAssign ? () => onAssign(rootTarget) : undefined}
        onAnnotate={onAnnotate ? () => onAnnotate(annotateAction.target) : undefined}
        onFinish={onFinish ? () => onFinish(rootTarget) : undefined}
        onDelete={onDelete} onRequestDelete={onRequestDelete} onEditInfo={onEditInfo}
      />
    </tr>
  );
}
