'use client';

import { Section } from './advanced-stats-primitives';
import { usePlayerColors } from '@/components/ui/player-color.context';
import { tailwindClassToHex, type PremiumVisualProps } from './advanced-stats-premium-shared';
import { useSetLensModel } from './advanced-stats-set-lens-model';
import { SetLensTabs } from './advanced-stats-set-lens-tabs';
import { SetLensScoreCard } from './set-lens-score-card';
import { MiniRadarSvg } from './advanced-stats-mini-radar-svg';
import { ComparativeBarRow } from './advanced-stats-comparative-bar-row';

export function SetLensSection({ stats, player1Name, player2Name, report }: PremiumVisualProps) {
  const colors = usePlayerColors();
  const p1Hex = tailwindClassToHex(colors.p1, '#CCFF00');
  const p2Hex = tailwindClassToHex(colors.p2, '#F8FAFC');

  const { sets, showAllTab, isAllMatch, selectedSet, setSelectedSet, currentSetBreakdown, radarAxes, setWinnerInfo, compBars } =
    useSetLensModel({ stats, player1Name, player2Name, report }, p1Hex, p2Hex);

  const scopeLabel = isAllMatch
    ? 'Jogo Todo'
    : currentSetBreakdown.isMatchTiebreak
      ? 'MTB'
      : `Set ${selectedSet}`;

  return (
    <Section title="Set Lens — Análise de Desempenho">
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5 items-start">
        <div className="flex flex-col gap-3">
          <SetLensTabs sets={sets} selectedSet={selectedSet} showAllTab={showAllTab} onSelect={setSelectedSet} />

          {!isAllMatch && (
            <SetLensScoreCard
              setBreakdown={currentSetBreakdown}
              player1Name={player1Name}
              player2Name={player2Name}
              winner={setWinnerInfo.winner}
            />
          )}

          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-black/25 border border-white/5">
            <div className="text-[11px] font-bold text-telemetry-text-muted uppercase tracking-wider mb-2 text-center">
              Radar de Desempenho ({scopeLabel})
            </div>
            <MiniRadarSvg
              axes={radarAxes}
              p1ColorHex={p1Hex}
              p2ColorHex={p2Hex}
              player1Name={player1Name}
              player2Name={player2Name}
            />
          </div>
        </div>

        <div className="rounded-xl bg-black/20 border border-white/5 p-4 space-y-1">
          <div className="text-[11px] font-bold text-telemetry-text-muted uppercase tracking-wider mb-2 flex justify-between">
            <span style={{ color: p1Hex }}>{player1Name}</span>
            <span>Estatísticas Comparativas ({scopeLabel})</span>
            <span style={{ color: p2Hex }}>{player2Name}</span>
          </div>

          {compBars.map((bar) => (
            <ComparativeBarRow
              key={bar.label}
              label={bar.label}
              p1Value={bar.p1Val}
              p2Value={bar.p2Val}
              p1Num={bar.p1Num}
              p2Num={bar.p2Num}
              tone={bar.tone}
              p1ColorHex={p1Hex}
              p2ColorHex={p2Hex}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}
