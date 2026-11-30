'use client';

import Link from 'next/link';
import { Fragment } from 'react';
import type { ClubMatchItem } from './types';
import { TimelineIcon } from './timeline-icon';
import { opensLiveView } from './club-match-formatters';

interface ClubMatchViewLinksProps {
  match: ClubMatchItem;
  matchTitle: string;
  openLive: boolean;
  floating?: { open: (matchId: string, title: string) => void } | null;
}

/** Link de visualização da partida (ou de stats) e atalho para a timeline. */
export function ClubMatchViewLinks({ match: m, matchTitle, openLive, floating }: ClubMatchViewLinksProps) {
  return (
    <Fragment>
      {openLive ? (
        <button
          type="button" onClick={() => floating!.open(m.id, matchTitle)}
          title="Visualizar a partida"
          className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-blue text-white text-xs sm:text-sm font-medium rounded-lg hover:opacity-90 transition-colors shadow-sm cursor-pointer"
        >
          Ver Partida
        </button>
      ) : (
        <Link
          href={opensLiveView(m.state) ? `/matches/acompanhar/${m.id}` : `/match/${m.id}/report`}
          title="Visualizar a partida"
          className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-blue text-white text-xs sm:text-sm font-medium rounded-lg hover:opacity-90 transition-colors shadow-sm cursor-pointer"
        >
          {opensLiveView(m.state) ? 'Ver Partida' : 'Stats'}
        </Link>
      )}
      <Link
        href={`/match/${m.id}/report`} aria-label="Ver timeline" title="Ver timeline da partida"
        className="inline-flex items-center justify-center px-2 py-1 sm:px-2.5 sm:py-1.5 bg-telemetry-elevated border border-white/10 text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-white/10 text-xs sm:text-sm rounded-lg transition-colors shadow-sm"
      >
        <TimelineIcon />
      </Link>
    </Fragment>
  );
}
