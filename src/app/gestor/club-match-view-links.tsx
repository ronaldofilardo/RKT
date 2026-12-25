'use client';

import Link from 'next/link';
import { useAreaPath } from '@/hooks/use-area-path';
import type { ClubMatchItem } from './types';
import { resolveAnnotationViewControls } from './club-match-formatters';

interface ClubMatchViewLinksProps {
  match: ClubMatchItem;
  matchTitle: string;
  annotatorName?: string;
  currentUserId?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
}

/** Controles de visualização da anotação: ao vivo e estatísticas. */
export function ClubMatchViewLinks({
  match: m, matchTitle, annotatorName, currentUserId, floating,
}: ClubMatchViewLinksProps) {
  const toAreaPath = useAreaPath();
  const { showLive, showStats } = resolveAnnotationViewControls(m, currentUserId);
  if (!showLive && !showStats) return null;

  const liveTitle = annotatorName ? `Acompanhar ao vivo (${annotatorName})` : 'Acompanhar partida ao vivo';
  const statsTitle = annotatorName ? `Ver estatísticas (${annotatorName})` : 'Ver estatísticas da partida';
  const statsPrimary = !showLive && m.state === 'FINISHED';
  const statsClassName = statsPrimary
    ? 'inline-flex items-center px-2 py-0.5 bg-telemetry-blue text-white text-[11px] font-medium rounded-md hover:opacity-90 transition-colors cursor-pointer'
    : 'inline-flex items-center px-2 py-0.5 bg-telemetry-elevated border border-white/10 text-telemetry-text-primary text-[11px] font-medium rounded-md hover:bg-white/10 transition-colors cursor-pointer';

  return (
    <span className="inline-flex items-center gap-1">
      {showLive && (floating ? (
        <button
          type="button" onClick={() => floating.open(m.id, matchTitle)}
          title={liveTitle}
          className="inline-flex items-center px-2 py-0.5 bg-telemetry-blue text-white text-[11px] font-medium rounded-md hover:opacity-90 transition-colors cursor-pointer"
        >
          Ao vivo
        </button>
      ) : (
        <Link
          href={`/matches/acompanhar/${m.id}`}
          title={liveTitle}
          className="inline-flex items-center px-2 py-0.5 bg-telemetry-blue text-white text-[11px] font-medium rounded-md hover:opacity-90 transition-colors cursor-pointer"
        >
          Ao vivo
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
