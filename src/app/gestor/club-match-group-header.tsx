'use client';

import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import { ClubMatchScopeBadge } from './club-match-scope-badge';
import { ClubMatchGroupDesignees } from './club-match-group-designees';

interface ClubMatchGroupHeaderProps {
  group: ClubMatchGroup;
  colSpan: number;
  onAssignCoach?: (match: ClubMatchItem) => void;
  onAnnotateCoach?: (match: ClubMatchItem) => void;
  currentUserId?: string;
}

function formatGroupSide(
  primaryName: string | undefined,
  partnerName: string | undefined,
  fallback: string,
): string {
  const base = primaryName || fallback;
  return partnerName ? `${base} / ${partnerName}` : base;
}

function resolveGroupHeaderTitle(group: ClubMatchGroup): string {
  if (!group.source) return 'Partidas privadas / avulsas';
  const ref = group.source;
  const tpl = group.template;
  const p1Partner = ref.player1Partner?.name || tpl?.player1Partner?.name;
  const p2Partner = ref.player2Partner?.name || tpl?.player2Partner?.name;
  const isDoubles = ref.matchType === 'DOUBLES' || tpl?.matchType === 'DOUBLES' || Boolean(p1Partner || p2Partner);
  const p1Name = formatGroupSide(ref.player1?.name || tpl?.player1?.name, p1Partner, 'Jogador 1');
  const p2Name = formatGroupSide(ref.player2?.name || tpl?.player2?.name, p2Partner, 'Jogador 2');
  return `${isDoubles ? '[Duplas] ' : ''}${p1Name} × ${p2Name}`;
}

export function ClubMatchGroupHeader({
  group, colSpan, onAssignCoach, onAnnotateCoach, currentUserId,
}: ClubMatchGroupHeaderProps) {
  const isPrivateStandalone = group.key === 'private';
  const matchTitle = resolveGroupHeaderTitle(group);
  const assignTarget = group.template ?? group.matches[0] ?? null;
  const countLabel = group.matches.length === 1 ? 'anotação' : 'anotações';

  return (
    <tr className="bg-telemetry-elevated/50">
      <th colSpan={colSpan} scope="colgroup" className="px-3 py-2.5 text-left text-xs font-semibold text-telemetry-text-primary">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-left">
            {group.source && <ClubMatchScopeBadge scope={group.source.eventScope} />}
            <span>{matchTitle}</span>
            <span className="text-[11px] font-normal text-telemetry-text-muted">· {group.matches.length} {countLabel}</span>
          </div>
          {!isPrivateStandalone && (
            <ClubMatchGroupDesignees
              group={group}
              assignTarget={assignTarget}
              onAssignCoach={onAssignCoach}
              onAnnotate={onAnnotateCoach}
              currentUserId={currentUserId}
            />
          )}
        </div>
      </th>
    </tr>
  );
}
