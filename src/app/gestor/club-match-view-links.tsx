'use client';

import Link from 'next/link';
import { useAreaPath } from '@/hooks/use-area-path';
import type { ClubMatchItem } from './types';
import { resolveAnnotationViewControls } from './club-match-formatters';
import { resolveLiveBadgePresentation } from './club-match-live-badge.logic';

interface ClubMatchViewLinksProps {
  match: ClubMatchItem;
  matchTitle: string;
  annotatorName?: string;
  currentUserId?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
}

/** Controles de visualização da anotação: status ao vivo/atividade e estatísticas. */
export function ClubMatchViewLinks({
  match: m, matchTitle, annotatorName, currentUserId, floating,
}: ClubMatchViewLinksProps) {
  const toAreaPath = useAreaPath();
  const { showLive, showStats } = resolveAnnotationViewControls(m, currentUserId);
  if (!showLive && !showStats) return null;

  const badge = resolveLiveBadgePresentation(m.liveActivity, annotatorName);
  const statsTitle = annotatorName ? `Ver estatísticas (${annotatorName})` : 'Ver estatísticas da partida';
  const statsPrimary = !showLive && m.state === 'FINISHED';
  const statsClassName = statsPrimary
    ? 'inline-flex items-center px-2 py-0.5 bg-telemetry-blue text-white text-xs font-medium rounded-md hover:opacity-90 transition-colors cursor-pointer'
    : 'inline-flex items-center px-2 py-0.5 bg-telemetry-elevated border border-telemetry-border/30 text-telemetry-text-primary text-xs font-medium rounded-md hover:bg-telemetry-elevated/70 transition-colors cursor-pointer';

  const liveContent = (
    <>
      {badge.showLiveDot && (
        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-white motion-safe:animate-pulse" />
      )}
      {badge.label}
    </>
  );

  return (
    <span className="inline-flex items-center gap-1">
      {showLive && (floating ? (
        <button
          type="button" onClick={() => floating.open(m.id, matchTitle)}
          title={badge.title}
          className={badge.className}
        >
          {liveContent}
        </button>
      ) : (
        <Link href={`/matches/acompanhar/${m.id}`} title={badge.title} className={badge.className}>
          {liveContent}
        </Link>
      ))}
      {showStats && (
        <Link href={toAreaPath(`/match/${m.id}/report`) as any} title={statsTitle} className={statsClassName}>
          Stats
        </Link>
      )}
    </span>
  );
}
