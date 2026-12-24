'use client';

import React from 'react';
import Link from 'next/link';
import type { SpectatorFeedStatus, SpectatorMatchMeta } from '@/core/spectate';
import { getMatchFormatDisplayLabel } from '@/app/gestor/club-matches.logic';
import { SpectatorStatusBadge } from './SpectatorStatusBadge';

interface Props {
  match: SpectatorMatchMeta;
  status: SpectatorFeedStatus;
  updateText: string;
  /** Hide back button for embedded/floating surfaces */
  hideBack?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function SpectatorHeader({ match, status, updateText, hideBack = false, onRefresh, isRefreshing }: Props) {
  const [side1, side2] = match.sides;
  const formatLabel = getMatchFormatDisplayLabel(match.format);
  const showUpdateText = status !== 'PAUSED' && updateText;

  return (
    <header className="shrink-0 flex items-center gap-2 px-3 py-2 border-b border-telemetry-border/20 select-none">
      <div className="flex-1 min-w-0">
        <p className="m-0 truncate font-sans text-[13px] font-medium leading-tight">
          <span className="text-telemetry-text-primary">{side1.label}</span>
          <span className="text-telemetry-text-muted"> × </span>
          <span className="text-telemetry-volt">{side2.label}</span>
        </p>
        <p className="m-0 mt-0.5 truncate font-sans tabular-nums text-[11px] text-telemetry-text-muted">
          <span>{formatLabel}</span>
          {showUpdateText && (
            <>
              <span> · </span>
              <span>{updateText}</span>
            </>
          )}
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <SpectatorStatusBadge status={status} />
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Atualizar"
            className="!min-h-0 p-1.5 rounded-md text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated/60 transition-colors"
          >
            <svg className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M5.6 9A8 8 0 0119 11M18.4 15A8 8 0 015 13" />
            </svg>
          </button>
        )}

        {!hideBack && (
          <Link
            href="/dashboard"
            aria-label="Voltar ao dashboard"
            className="!min-h-0 flex shrink-0 items-center gap-1 rounded-md border border-telemetry-border/30 px-2 py-1 font-sans text-[11px] font-medium text-telemetry-text-muted transition-colors hover:text-telemetry-text-primary hover:bg-telemetry-elevated/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-telemetry-blue"
          >
            Voltar
          </Link>
        )}
      </div>
    </header>
  );
}
