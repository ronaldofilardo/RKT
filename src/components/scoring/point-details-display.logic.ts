import { abbreviateDoublesName } from './doubles-name-abbreviation.logic';
import type { PointDetailsDoublesInfo } from './use-point-details-modal.types';

export function buildPointDetailsLabels(
  winnerPlayerSide: 'player1' | 'player2',
  player1Name: string,
  player2Name: string,
  winnerName: string,
  doubles?: PointDetailsDoublesInfo,
) {
  const isDoubles = Boolean(doubles);
  const p1Pair = abbreviateDoublesName(player1Name, doubles?.player1Partner?.name);
  const p2Pair = abbreviateDoublesName(player2Name, doubles?.player2Partner?.name);
  const isP1Winner = winnerPlayerSide === 'player1';
  const doublesWinnerName = isDoubles ? `Dupla ${isP1Winner ? '1' : '2'} (${isP1Winner ? p1Pair : p2Pair})` : winnerName;
  const doublesLoserName = isDoubles
    ? `Dupla ${isP1Winner ? '2' : '1'} (${isP1Winner ? p2Pair : p1Pair})`
    : (isP1Winner ? player2Name : player1Name);
  return { isDoubles, doublesWinnerName, doublesLoserName };
}

export function getPointDetailsContainerClasses(isContained: boolean) {
  const pos = isContained ? 'absolute inset-0 z-[2000] p-2' : 'fixed inset-0 z-[2000]';
  const overlayClass = `${pos} flex items-center justify-center`;
  const dialogClass = isContained
    ? 'relative animate-[fadeInSlideUp_0.2s_ease-out] w-full max-w-full rounded-[16px] shadow-2xl flex flex-col max-h-[96%] overflow-y-auto'
    : 'relative animate-[fadeInSlideUp_0.2s_ease-out] w-[clamp(280px,90vw,560px)] landscape:w-[clamp(320px,85vw,580px)] modal-max-w-tablet mx-4 rounded-[20px] shadow-2xl flex flex-col max-h-[90vh] landscape:max-h-[96vh]';
  return { overlayClass, dialogClass };
}
