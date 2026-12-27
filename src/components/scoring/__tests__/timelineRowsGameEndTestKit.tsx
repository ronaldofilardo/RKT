import React from 'react';
import { render } from '@testing-library/react';
import { SetGroup } from '../timeline-rows';
import type { TimelinePoint } from '@/core/scoring/types';

export const baseTimelinePoint: TimelinePoint = {
  pointNumber: 1,
  winner: 'PLAYER_1',
  type: 'WINNER',
  server: 'player1',
  isFirstServe: true,
  isSecondServe: false,
  gameScore: { player1: 0, player2: 0 },
  gamesScore: { player1: 0, player2: 0 },
  setNumber: 1,
  isBreakPoint: false,
  isGameBall: false,
  isSetBall: false,
  rallyLength: 3,
  rallyDetails: null,
  pointDetails: {} as any,
};

export function makeTimelinePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    ...baseTimelinePoint,
    ...overrides,
  };
}

export function renderSetGroup(points: TimelinePoint[]) {
  return render(
    <table>
      <tbody>
        <SetGroup
          setNumber={1}
          points={points}
          allPoints={points}
          hasActiveFilters={false}
          isLast={false}
          matchId="m1"
          player1Name="Carlos Alcaraz"
          player2Name="Jannik Sinner"
        />
      </tbody>
    </table>
  );
}
