'use client';

import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { AdvancedMatchStats } from '@/core/report/compute-stats';
import { usePlayerColors } from '@/components/ui/player-color.context';
import { getMatchFormatDisplayLabel } from '@/app/gestor/club-matches.logic';
import { ScoreboardCard } from '@/components/scoring/ScoreboardCard';
import {
  buildFallbackScoreStateFromBreakdown,
  extractHeaderMeta,
  parseReportScoreState,
} from './report-scoreboard.logic';

interface HeaderProps {
  report?: ReportData;
  stats: AdvancedMatchStats;
  player1Name: string;
  player2Name: string;
}

export function AdvancedStatsHeader({ report, stats, player1Name, player2Name }: HeaderProps) {
  const colors = usePlayerColors();
  if (!report) return null;

  const meta = extractHeaderMeta(report, stats);
  const parsedScoreState =
    parseReportScoreState(report.scoreState, report.format) ??
    buildFallbackScoreStateFromBreakdown(report, stats.setBreakdown);

  return (
    <div className="bg-telemetry-elevated rounded-xl border border-white/10 p-4 mb-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 mb-3">
        <div>
          <span className={`font-bold text-sm mr-2 ${colors.p1}`}>{player1Name}</span>
          <span className="text-telemetry-text-muted">vs</span>
          <span className={`font-bold text-sm ml-2 ${colors.p2}`}>{player2Name}</span>
        </div>
        <div className="text-telemetry-blue font-semibold uppercase tracking-wider text-[11px]">
          {meta.mode} &bull; {getMatchFormatDisplayLabel(report.format)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,420px)_1fr] gap-4 items-center">
        {parsedScoreState && (
          <ScoreboardCard
            player1={report.player1}
            player2={report.player2}
            player1Partner={report.player1Partner}
            player2Partner={report.player2Partner}
            scoreState={parsedScoreState}
            format={report.format}
            className="w-full"
          />
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-telemetry-text-muted">
          <div>
            <div className="text-[10px] uppercase font-bold text-white/50">Evento</div>
            <div className="text-white font-medium truncate">{meta.event}</div>
            {meta.categoryRound && <div className="text-[11px] text-white/70">{meta.categoryRound}</div>}
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-white/50">Piso & Clima</div>
            <div className="text-white font-medium">{meta.court}</div>
            {meta.weather && <div className="text-[11px] text-white/70">{meta.weather}</div>}
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-white/50">Tempo Total</div>
            <div className="text-white font-sans tabular-nums font-bold text-sm">{meta.totalMin > 0 ? `${meta.totalMin} min` : '-'}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-white/50">Tempo Efetivo (est.)</div>
            <div className="text-white font-sans tabular-nums font-bold text-sm">{meta.effectiveMin > 0 ? `${meta.effectiveMin} min` : '-'}</div>
            {meta.secPerPoint > 0 && <div className="text-[11px] text-white/70 font-sans tabular-nums">{meta.secPerPoint}s / ponto</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
