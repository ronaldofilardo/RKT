import type { ClubMatchGroup } from './group-club-matches.logic';
import { formatClubMatchScore } from './club-matches.logic';
import { getStateBadge, getStateLabel } from './club-match-formatters';

interface ClubMatchAnnotatorsCellProps {
  group: ClubMatchGroup;
}

export function ClubMatchAnnotatorsCell({ group }: ClubMatchAnnotatorsCellProps) {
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
      <div className="flex flex-wrap items-center gap-1">
        {group.matches.map((m) => {
          const name = m.createdByUser?.name || m.assignedCoach?.name || 'Anotador';
          const scoreText = formatClubMatchScore(m.scoreState, m.format, m.state);
          return (
            <div
              key={m.id}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-white/10 bg-white/[0.04]"
            >
              <span className="font-semibold text-telemetry-text-primary">{name}</span>
              {scoreText !== '—' && (
                <span className="font-mono text-[11px] text-telemetry-text-muted">[{scoreText}]</span>
              )}
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${getStateBadge(m.state)}`}>
                {getStateLabel(m.state)}
              </span>
            </div>
          );
        })}

        {unstartedCoaches.map((c) => (
          <div
            key={c.id}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-white/10 bg-white/[0.02] text-telemetry-text-muted"
          >
            <span className="font-medium text-telemetry-blue-light">{c.name}</span>
            <span className="text-[10px]">— não iniciada</span>
          </div>
        ))}
      </div>
    </td>
  );
}
