'use client';

import type { ClubMatchGroup } from './group-club-matches.logic';
import { formatClubMatchScore } from './club-matches.logic';
import { getStateBadge, getStateLabel } from './club-match-formatters';
import { formatStaleLabel } from './club-match-live-badge.logic';
import { ClubMatchViewLinks } from './club-match-view-links';

interface ClubMatchAnnotatorsCellProps {
  group: ClubMatchGroup;
  matchTitle: string;
  currentUserId?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
}

export function ClubMatchAnnotatorsCell({
  group, matchTitle, currentUserId, floating,
}: ClubMatchAnnotatorsCellProps) {
  const coaches = group.template?.assignedCoaches ?? group.source?.assignedCoaches ?? group.matches[0]?.assignedCoaches ?? [];
  const legacyCoach = group.template?.assignedCoach ?? group.source?.assignedCoach ?? group.matches[0]?.assignedCoach;
  const designatedCoaches = coaches.length > 0
    ? coaches.map((ac) => ac.coach)
    : legacyCoach ? [legacyCoach] : [];

  const unstartedCoaches = designatedCoaches.filter(
    (c) => !group.matches.some((m) => m.createdByUserId === c.id),
  );

  if (group.matches.length === 0 && unstartedCoaches.length === 0) {
    return (
      <td className="px-3 py-2.5 text-xs text-telemetry-text-muted italic">
        Sem anotação iniciada
      </td>
    );
  }

  return (
    <td className="px-3 py-2 text-xs">
      <div className="flex flex-col items-start gap-1.5">
        {group.matches.map((m) => {
          const isSelfGestor = Boolean(currentUserId && m.createdByUserId === currentUserId);
          const name = isSelfGestor
            ? 'Gestor'
            : m.createdByUser?.name || m.assignedCoach?.name || 'Anotador';
          const scoreText = formatClubMatchScore(m.scoreState, m.format, m.state);
          return (
            <div
              key={m.id}
              className="inline-flex flex-wrap items-center gap-1.5 px-2 py-1 rounded-lg border border-telemetry-border/10 bg-white/[0.04]"
            >
              <span className="font-semibold text-telemetry-text-primary">{name}</span>
              {scoreText !== '—' && (
                <span className="font-sans tabular-nums text-xs text-telemetry-text-muted">[{scoreText}]</span>
              )}
              <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${getStateBadge(m.state, m.liveActivity)}`}>
                {getStateLabel(m.state)}
              </span>
              {isSelfGestor && m.state === 'IN_PROGRESS' && m.liveActivity?.status === 'STALE' && (
                <span
                  title="Sem anotações recentes (partida não finalizada)"
                  className="px-1.5 py-0.5 rounded text-xs font-medium bg-telemetry-elevated text-telemetry-alert border border-telemetry-alert/30"
                >
                  {formatStaleLabel(m.liveActivity)}
                </span>
              )}
              <ClubMatchViewLinks
                match={m}
                matchTitle={matchTitle}
                annotatorName={name}
                currentUserId={currentUserId}
                floating={floating}
              />
            </div>
          );
        })}

        {unstartedCoaches.map((c) => (
          <div
            key={c.id}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-telemetry-border/10 bg-white/[0.02] text-telemetry-text-muted"
          >
            <span className="font-medium text-telemetry-blue-light">{c.name}</span>
            <span className="text-xs">— não iniciada</span>
          </div>
        ))}
      </div>
    </td>
  );
}
