import type { TennisFormat } from '@/core/scoring/types';
import { isMatchTiebreakSetIndex as isMatchTiebreakSetIndexCanonical } from '@/lib/matchConfig';

type Side = 'player1' | 'player2';
type SetGames = { player1: number; player2: number };

export interface NextServerParams {
  currentServer: Side;
  /** Sacador do Game 1 da partida (âncora fixa; se omitido, cai para currentServer). */
  initialServer?: Side;
  p1Games: number;
  p2Games: number;
  format: TennisFormat;
  tiebreakPoints?: SetGames | null;
  completedSets?: SetGames[];
}

function flipServer(server: Side): Side {
  return server === 'player1' ? 'player2' : 'player1';
}

function serverByTiebreakTurn(tbInitialServer: Side, totalPoints: number): Side {
  // Regra ITF (Regra 5b): 1º saca 1 ponto; depois alterna a cada 2 pontos.
  const turn = Math.floor((totalPoints + 1) / 2);
  return turn % 2 === 0 ? tbInitialServer : flipServer(tbInitialServer);
}

function computeMtServer(params: NextServerParams, completedSets: SetGames[]): Side {
  const totalPoints = params.tiebreakPoints
    ? params.tiebreakPoints.player1 + params.tiebreakPoints.player2
    : params.p1Games + params.p2Games;
  const gamesBeforeMT = completedSets.reduce((sum, s) => sum + s.player1 + s.player2, 0);
  const tbInitialServer = params.initialServer !== undefined
    ? (gamesBeforeMT % 2 === 0 ? params.initialServer : flipServer(params.initialServer))
    : params.currentServer;
  return serverByTiebreakTurn(tbInitialServer, totalPoints);
}

function computeRegularTbServer(
  initialServer: Side,
  p1Games: number,
  p2Games: number,
  tiebreakPoints: SetGames,
  completedSets: SetGames[],
): Side {
  const totalGamesBeforeTb = completedSets.reduce((sum, s) => sum + s.player1 + s.player2, p1Games + p2Games);
  const tbInitialServer = totalGamesBeforeTb % 2 === 0 ? initialServer : flipServer(initialServer);
  return serverByTiebreakTurn(tbInitialServer, tiebreakPoints.player1 + tiebreakPoints.player2);
}

export function getNextServerAfterSet(params: NextServerParams): Side {
  const { currentServer, initialServer = currentServer, p1Games, p2Games, format, tiebreakPoints, completedSets = [] } = params;
  const p1Sets = completedSets.filter(s => s.player1 > s.player2).length;
  const p2Sets = completedSets.filter(s => s.player2 > s.player1).length;
  const isMatchTiebreakSet = isMatchTiebreakSetIndexCanonical(
    completedSets.length,
    { player1: p1Sets, player2: p2Sets },
    format,
    { player1: p1Games, player2: p2Games },
  );

  if (isMatchTiebreakSet) {
    return computeMtServer(params, completedSets);
  }
  if (tiebreakPoints && p1Games === p2Games) {
    return computeRegularTbServer(initialServer, p1Games, p2Games, tiebreakPoints, completedSets);
  }
  const totalGamesInMatch = completedSets.reduce((sum, set) => sum + set.player1 + set.player2, p1Games + p2Games);
  return totalGamesInMatch % 2 === 0 ? initialServer : flipServer(initialServer);
}
