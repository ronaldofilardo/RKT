'use client';

import { useMemo } from 'react';
import { Section } from './advanced-stats-primitives';
import { usePlayerColors } from '@/components/ui/player-color.context';
import { useTheme } from '@/contexts/ThemeContext';
import { resolvePlayerPairHex, type PremiumVisualProps } from './advanced-stats-premium-shared';
import { useFioDoJogoModel } from './advanced-stats-fio-do-jogo-model';
import { buildPlayerNameMap } from './fio-do-jogo-ribbon-inspect.logic';
import { FioDoJogoFilters } from './advanced-stats-fio-do-jogo-filters';
import { FioDoJogoCards } from './advanced-stats-fio-do-jogo-cards';
import { FioDoJogoRibbon } from './advanced-stats-fio-do-jogo-ribbon';
import { FioDoJogoStreaksTable } from './advanced-stats-fio-do-jogo-streaks';

// Momentum & Score Runs (filtros + cards + fita + sequências)
export function FioDoJogoSection({ stats, player1Name, player2Name, report }: PremiumVisualProps) {
  const colors = usePlayerColors();
  const { resolvedTheme } = useTheme();
  const { p1Hex, p2Hex } = resolvePlayerPairHex(colors.p1, colors.p2, resolvedTheme);
  const playerNameById = useMemo(() => buildPlayerNameMap(report), [report]);

  const {
    selectedSetFilter,
    setSelectedSetFilter,
    inspectedPoint,
    setInspectedPoint,
    availableSets,
    dominanceMetrics,
    ribbonPoints,
  } = useFioDoJogoModel({ stats, player1Name, player2Name, report });

  return (
    <Section title="Momentum & Score Runs">
      {/* CABEÇALHO E FILTROS */}
      <FioDoJogoFilters
        selectedSetFilter={selectedSetFilter}
        onSelectSet={setSelectedSetFilter}
        availableSets={availableSets}
      />

      {/* CARDS DE RESUMO DE DOMÍNIO */}
      <FioDoJogoCards metrics={dominanceMetrics} p1Hex={p1Hex} p2Hex={p2Hex} />

      {/* FITA PONTO-A-PONTO (BEAD MOMENTUM RIBBON) */}
      <FioDoJogoRibbon
        ribbonPoints={ribbonPoints}
        inspectedPoint={inspectedPoint}
        onInspect={setInspectedPoint}
        player1Name={player1Name}
        player2Name={player2Name}
        playerNameById={playerNameById}
      />

      {/* QUADRO DE FREQUÊNCIA DE SEQUÊNCIAS */}
      <FioDoJogoStreaksTable
        momentum={stats.momentum}
        player1Name={player1Name}
        player2Name={player2Name}
      />
    </Section>
  );
}
