'use client';

import { usePlayerColors } from '@/components/ui/player-color.context';
import { direcaoLabel, efeitoLabel } from './timeline.logic';
import type { PointRowProps } from './timeline-row.logic';
import { resolveServerInitials, resolveWinnerInitials } from './timeline-row-initials.logic';
import { IdentityCells, NoteCell, RallyDetailCells, ServeOutcomeCells } from './timeline-row-cells';
import { GapCell, PointRowWithInsert, SegmentBreakCell } from './timeline-row-inserts';

// Re-export de compatibilidade (interface movida para ./timeline-row.logic).
export type { PointRowProps } from './timeline-row.logic';

function resolveServeFields(p: PointRowProps['point']) {
  const rd = p.rallyDetails;
  const firstOutcome = p.firstServeOutcome;
  const secondOutcome = p.secondServeOutcome;
  const firstEffect = firstOutcome === 'ace' ? efeitoLabel(rd?.efeito) : firstOutcome ? efeitoLabel(p.firstFault?.serveEffect) : '–';
  const firstDir = firstOutcome === 'ace' ? direcaoLabel(rd?.direcao) : firstOutcome ? direcaoLabel(p.firstFault?.direction) : '–';
  const secondEffect = secondOutcome ? efeitoLabel(rd?.efeito) : '–';
  const secondDir = secondOutcome ? direcaoLabel(rd?.direcao) : '–';
  return { firstOutcome, secondOutcome, firstEffect, firstDir, secondEffect, secondDir };
}

export function PointRow({ point: p, hasGap, isLast: _isLast, matchId, isFirstPointOfGame, player1Name, player2Name, doubles, isMatchTb, hideGamesColumn, initialGames = 0 }: PointRowProps) {
  const colors = usePlayerColors();
  const isServeDecidedPoint = p.type === 'ACE' || p.type === 'DOUBLE_FAULT' || p.type === 'FAULT_FIRST';
  const serverNumber = p.server === 'player1' ? 1 : 2;
  const winnerNumber = p.winner === 'PLAYER_1' ? 1 : 2;
  const winnerBorder = winnerNumber === 1 ? colors.p1Border : colors.p2Border;
  const rowClass = [
    'border-b border-telemetry-border/5 hover:bg-telemetry-elevated/50 transition-colors',
    `border-l-[3px] ${winnerBorder}`,
    p.isBreakPoint ? 'bg-telemetry-alert/10' : '',
  ].join(' ');
  const ariaLabel = `Ponto: ${p.winner === 'PLAYER_1' ? 'P1' : 'P2'} venceu`;
  const serverInitials = resolveServerInitials({ serverNumber, pointServerId: p.serverId ?? p.pointDetails?.serverId, player1Name, player2Name, doubles });
  const winnerInitials = resolveWinnerInitials({ winnerNumber, player1Name, player2Name, doubles });
  const s = resolveServeFields(p);

  const cells = (
    <>
      <IdentityCells
        p={p}
        serverInitials={serverInitials}
        winnerInitials={winnerInitials}
        isFirstPointOfGame={isFirstPointOfGame}
        isMatchTb={isMatchTb}
        hideGamesColumn={hideGamesColumn}
        serverNumber={serverNumber}
        winnerNumber={winnerNumber}
        initialGames={initialGames}
      />
      <ServeOutcomeCells outcome={s.firstOutcome} effect={s.firstEffect} direction={s.firstDir} />
      <ServeOutcomeCells outcome={s.secondOutcome} effect={s.secondEffect} direction={s.secondDir} />
      <RallyDetailCells p={p} isServeDecidedPoint={isServeDecidedPoint} />
      <NoteCell p={p} matchId={matchId} />
    </>
  );

  if (p.segmentBreak) {
    return (
      <PointRowWithInsert insert={<SegmentBreakCell segmentBreak={p.segmentBreak} />} rowClass={rowClass} ariaLabel={ariaLabel}>
        {cells}
      </PointRowWithInsert>
    );
  }

  if (hasGap) {
    return (
      <PointRowWithInsert insert={<GapCell />} rowClass={rowClass} ariaLabel={ariaLabel}>
        {cells}
      </PointRowWithInsert>
    );
  }

  return (
    <tr className={rowClass} aria-label={ariaLabel}>
      {cells}
    </tr>
  );
}
